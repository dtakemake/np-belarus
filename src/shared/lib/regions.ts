import { readFile } from "node:fs/promises";

export const regionKeys = [
  "addr:region",
  "addr:region:be",
  "addr:region:ru",
] as const;

export const regionTagKeys = new Set<string>( regionKeys );

export type Region = {
  id: number;
  "addr:region": string;
  "addr:region:be": string;
  "addr:region:ru": string;
  slug: string;
};

/** Checks whether a value is a non-array object. */
function isRecord ( value: unknown ): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray( value );
}

/** Validates the fields required for a region dictionary entry. */
function isRegion ( value: unknown ): value is Region {
  return (
    isRecord( value ) &&
    typeof value.id === "number" &&
    typeof value.slug === "string" &&
    regionKeys.every( ( key ) => typeof value[ key ] === "string" )
  );
}

/** Loads regions indexed by each supported name variant. */
export async function loadRegions (): Promise<Map<string, number>> {
  const data: unknown = JSON.parse(
    await readFile( "src/data/np-regions.json", "utf8" ),
  );

  if ( !Array.isArray( data ) ) {
    throw new TypeError( "src/data/np-regions.json должен содержать JSON-массив" );
  }

  const regionIdByName = new Map<string, number>();

  for ( const region of data ) {
    if ( !isRegion( region ) ) {
      throw new TypeError( "Некорректная запись в src/data/np-regions.json" );
    }

    for ( const key of regionKeys ) {
      regionIdByName.set( region[ key ], region.id );
    }
  }

  return regionIdByName;
}
