import { readFile } from "node:fs/promises";

export const districtKeys = [
  "addr:district",
  "addr:district:be",
  "addr:district:ru",
] as const;

export const districtTagKeys = new Set<string>( districtKeys );

export type District = {
  id: number;
  regionId: number;
  "addr:district": string;
  "addr:district:be": string;
  "addr:district:ru": string;
  slug: string;
};

/** Checks whether a value is a non-array object. */
function isRecord ( value: unknown ): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray( value );
}

/** Validates the fields required for a district dictionary entry. */
function isDistrict ( value: unknown ): value is District {
  return (
    isRecord( value ) &&
    typeof value.id === "number" &&
    typeof value.regionId === "number" &&
    typeof value.slug === "string" &&
    districtKeys.every( ( key ) => typeof value[ key ] === "string" )
  );
}

/** Loads districts indexed by each supported name variant. */
export async function loadDistricts (): Promise<Map<string, District[]>> {
  const data: unknown = JSON.parse(
    await readFile( "src/data/np-districts.json", "utf8" ),
  );

  if ( !Array.isArray( data ) ) {
    throw new TypeError( "src/data/np-districts.json должен содержать JSON-массив" );
  }

  const districtCandidatesByName = new Map<string, District[]>();

  for ( const district of data ) {
    if ( !isDistrict( district ) ) {
      throw new TypeError( "Некорректная запись в src/data/np-districts.json" );
    }

    for ( const key of districtKeys ) {
      const candidates = districtCandidatesByName.get( district[ key ] );
      if ( candidates ) {
        candidates.push( district );
      } else {
        districtCandidatesByName.set( district[ key ], [ district ] );
      }
    }
  }

  return districtCandidatesByName;
}
