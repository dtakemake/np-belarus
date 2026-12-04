import { loadJsonDictionary } from "./dictionary.ts";
import { isRecord } from "./is-record.ts";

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
  const regions = await loadJsonDictionary( "src/data/np-regions.json", isRegion );
  const regionIdByName = new Map<string, number>();

  for ( const region of regions ) {
    for ( const key of regionKeys ) {
      regionIdByName.set( region[ key ], region.id );
    }
  }

  return regionIdByName;
}
