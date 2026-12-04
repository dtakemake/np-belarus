import { loadJsonDictionary } from "./dictionary.ts";
import { isRecord } from "./is-record.ts";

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
  const districts = await loadJsonDictionary( "src/data/np-districts.json", isDistrict );
  const districtCandidatesByName = new Map<string, District[]>();

  for ( const district of districts ) {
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
