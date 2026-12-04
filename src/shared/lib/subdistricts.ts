import { loadJsonDictionary } from "./dictionary.ts";
import { isRecord } from "./is-record.ts";

export const subdistrictTagKey = "addr:subdistrict";
export const subdistrictTagKeys = new Set<string>( [ subdistrictTagKey ] );

export type Subdistrict = {
  id: number;
  regionId: number;
  districtId: number;
  "addr:subdistrict": string;
  slug: string;
};

/** Validates the fields required for a subdistrict dictionary entry. */
function isSubdistrict ( value: unknown ): value is Subdistrict {
  return (
    isRecord( value ) &&
    typeof value.id === "number" &&
    typeof value.regionId === "number" &&
    typeof value.districtId === "number" &&
    typeof value.slug === "string" &&
    typeof value[ subdistrictTagKey ] === "string"
  );
}

/** Creates a lookup key scoped to a region and district. */
export function getSubdistrictLookupKey (
  regionId: number,
  districtId: number,
  name: string,
): string {
  return JSON.stringify( [ regionId, districtId, name ] );
}

/** Loads subdistrict IDs indexed by region, district, and name. */
export async function loadSubdistricts (): Promise<Map<string, number>> {
  const subdistricts = await loadJsonDictionary( "src/data/np-subdistricts.json", isSubdistrict );
  const subdistrictIdByLocationAndName = new Map<string, number>();

  for ( const subdistrict of subdistricts ) {
    const key = getSubdistrictLookupKey(
      subdistrict.regionId,
      subdistrict.districtId,
      subdistrict[ subdistrictTagKey ],
    );
    const existingId = subdistrictIdByLocationAndName.get( key );

    if ( existingId !== undefined && existingId !== subdistrict.id ) {
      throw new TypeError(
        `Неоднозначная запись подрайона в src/data/np-subdistricts.json: ${ subdistrict[ subdistrictTagKey ] }`,
      );
    }

    subdistrictIdByLocationAndName.set( key, subdistrict.id );
  }

  return subdistrictIdByLocationAndName;
}
