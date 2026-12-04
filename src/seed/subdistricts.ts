import subdistrictData from "../data/np-subdistricts.json" with { type: "json" };
import type { NewSubdistrict } from "../types/tables.js";

/**
 * Данные для сидирования таблицы `np_subdistricts`.
 * Маппит ключи `addr:subdistrict*` из np-subdistricts.json
 * в колонки `name`/`nameBe`/`nameRu`.
 */
export const subdistrictsSeed: NewSubdistrict[] = subdistrictData.map( ( subdistrict ) => ( {
  id: subdistrict.id,
  regionId: subdistrict.regionId,
  districtId: subdistrict.districtId,
  name: subdistrict[ "addr:subdistrict" ],
  nameBe: subdistrict[ "addr:subdistrict:be" ],
  nameRu: subdistrict[ "addr:subdistrict:ru" ],
  slug: subdistrict.slug,
} ) );
