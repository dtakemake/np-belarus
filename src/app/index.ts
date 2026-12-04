import { createReadStream, createWriteStream } from "node:fs";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { transformOsmPbfToJson } from "osmix";
import type { Location, LocationType } from "../types/location.ts";
import { districtTagKeys, loadDistricts, type District } from "../shared/lib/districts.ts";
import { buildLocationFields } from "../shared/lib/location-fields.ts";
import { lemmatize } from "../shared/lib/lemmatize.ts";
import { regionTagKeys, loadRegions } from "../shared/lib/regions.ts";
import { isSettlementCandidate } from "../shared/lib/settlement.ts";
import {
  getSubdistrictLookupKey,
  loadSubdistricts,
  subdistrictTagKey,
} from "../shared/lib/subdistricts.ts";
import { applyTagFixes } from "../shared/lib/tag-fixes.ts";
import { slugify } from "transliteration";

const input = "src/data/belarus-261127.osm.pbf";
const output = "src/data/np-locations.json";

function collectTagNames (
  tags: Record<string, unknown>,
  tagKeys: Set<string>,
): string[] {
  const names: string[] = [];

  for ( const [ key, value ] of Object.entries( tags ) ) {
    if ( tagKeys.has( key ) && typeof value === "string" ) {
      names.push( value );
    }
  }

  return names;
}

function resolveRegionId (
  tags: Record<string, unknown>,
  regionIdByName: Map<string, number>,
  objectId: string,
): number | undefined {
  const regionNames = collectTagNames( tags, regionTagKeys );

  const regionId = regionNames
    .map( ( name ) => regionIdByName.get( name ) )
    .find( ( id ): id is number => id !== undefined );

  if ( regionId === undefined ) {
    console.error(
      `Пропущен объект OSM ${ objectId }: область не найдена в src/data/np-regions.json (${ regionNames.join( ", " ) })`,
    );
  }

  return regionId;
}

function resolveDistrict (
  tags: Record<string, unknown>,
  districtCandidatesByName: Map<string, District[]>,
  regionId: number,
  objectId: string,
): District | undefined {
  const districtNames = collectTagNames( tags, districtTagKeys );

  const district = districtNames
    .flatMap( ( name ) => districtCandidatesByName.get( name ) ?? [] )
    .find( ( candidate ) => candidate.regionId === regionId );

  if ( district === undefined ) {
    console.error(
      `Пропущен объект OSM ${ objectId }: район не найден в src/data/np-districts.json (${ districtNames.join( ", " ) })`,
    );
  }

  return district;
}

async function buildOutputItem (
  item: { id: number; lon: number; lat: number; tags: Record<string, unknown> },
  regionId: number,
  districtId: number,
  subdistrictId?: number,
): Promise<Location> {
  const fields = buildLocationFields( item.tags );
  const names = fields.names;
  const russianName = names?.ru;

  // это маловероятно
  if ( typeof russianName !== "string" ) {
    throw new Error( `В объекте OSM ${ item.id } отсутствует русское название name:ru` );
  }

  const lemmas = await lemmatize( russianName );

  return {
    id: item.id,
    lon: item.lon,
    lat: item.lat,
    regionId,
    districtId,
    ...( subdistrictId === undefined ? {} : { subdistrictId } ),
    locationType: item.tags.place as LocationType,
    slug: slugify( russianName ),
    ...fields,
    names: {
      ...names,
      ruLemma: lemmas.join( " " ),
    },
  };
}

export async function buildLocations (): Promise<void> {
  const regionIdByName = await loadRegions();
  const districtCandidatesByName = await loadDistricts();
  const subdistrictIdByLocationAndName = await loadSubdistricts();

  const source = createReadStream( input );
  const chunks = source[ Symbol.asyncIterator ]();

  const pbfStream = new ReadableStream<Uint8Array>( {
    /** Reads the next PBF chunk into the byte stream. */
    async pull ( controller ) {
      const { value, done } = await chunks.next();

      if ( done ) {
        controller.close();
      } else {
        controller.enqueue( Uint8Array.from( value ) );
      }
    },
    /** Closes the source file when the byte stream is cancelled. */
    cancel () {
      source.destroy();
    },
  } );

  const transformData = transformOsmPbfToJson( pbfStream );

  /** Yields JSON items produced by the OSM PBF transformer. */
  async function* readJsonItems () {
    const reader = transformData.getReader();

    try {
      while ( true ) {
        const { value, done } = await reader.read();
        if ( done ) return;
        yield value;
      }
    } finally {
      reader.releaseLock();
    }
  }

  const jsonItems = Readable.from( readJsonItems() );

  let first = true;
  let skippedWithoutRussianName = 0;

  const jsonArray = new Transform( {
    writableObjectMode: true,
    /** Filters settlements and serializes each retained item into a JSON array. */
    transform ( item: unknown, _encoding, callback ) {
      if ( !isSettlementCandidate( item ) ) {
        callback();
        return;
      }

      applyTagFixes( item.tags );

      const objectId = String( item.id );
      const russianName = item.tags[ "name:ru" ];

      if ( typeof russianName !== "string" || russianName.trim().length === 0 ) {
        skippedWithoutRussianName++;
        callback();
        return;
      }

      const addrRegion = item.tags[ "addr:region" ];

      if ( typeof addrRegion !== "string" || addrRegion.length === 0 ) {
        console.error( `Пропущен объект OSM ${ objectId }: отсутствует тег addr:region` );

        callback();
        return;
      }

      const regionId = resolveRegionId( item.tags, regionIdByName, objectId );

      if ( regionId === undefined ) {
        callback();
        return;
      }

      const district = resolveDistrict(
        item.tags,
        districtCandidatesByName,
        regionId,
        objectId,
      );

      if ( district === undefined ) {
        callback();
        return;
      }

      let subdistrictId: number | undefined;
      if ( subdistrictTagKey in item.tags ) {
        const subdistrictName = item.tags[ subdistrictTagKey ];

        if ( typeof subdistrictName !== "string" || subdistrictName.length === 0 ) {
          console.error(
            `Пропущен объект OSM ${ objectId }: некорректный тег ${ subdistrictTagKey }`,
          );
          callback();
          return;
        }

        subdistrictId = subdistrictIdByLocationAndName.get(
          getSubdistrictLookupKey( regionId, district.id, subdistrictName ),
        );

        if ( subdistrictId === undefined ) {
          console.error(
            `Пропущен объект OSM ${ objectId }: подрайон "${ subdistrictName }" не найден в src/data/np-subdistricts.json для regionId=${ regionId }, districtId=${ district.id }`,
          );
          callback();
          return;
        }
      }

      void buildOutputItem(
        item,
        regionId,
        district.id,
        subdistrictId,
      )
        .then( ( filteredItem ) =>
          `${ first ? "[\n" : ",\n" }${ JSON.stringify( filteredItem, null, 2 ).replace( /^/gm, "  " ) }`,
        )
        .then(
          ( serializedItem ) => {
            callback( null, serializedItem );
            first = false;
          },
          ( error: unknown ) => {
            callback( error instanceof Error ? error : new Error( String( error ) ) );
          },
        );
    },
    /** Closes the JSON array, or emits an empty array when nothing was retained. */
    flush ( callback ) {
      if ( skippedWithoutRussianName > 0 ) {
        console.log( `Пропущено объектов без русского названия: ${ skippedWithoutRussianName }` );
      }
      callback( null, first ? "[]" : "\n]\n" );
    },
  } );

  await pipeline(
    jsonItems,
    jsonArray,
    createWriteStream( output, { encoding: "utf8" } ),
  );

  console.log( `Создан файл ${ output }` );
}
