import districtData from "../data/np-districts.json" with { type: "json" };
import type { NewDistrict } from "../types/tables.js";

/**
 * Данные для сидирования таблицы `np_districts`.
 * Маппит ключи `addr:district*` из np-districts.json в колонки `name`/`nameBe`/`nameRu`.
 */
export const districtsSeed: NewDistrict[] = districtData.map( ( district ) => ( {
  id: district.id,
  regionId: district.regionId,
  name: district[ "addr:district" ],
  nameBe: district[ "addr:district:be" ],
  nameRu: district[ "addr:district:ru" ],
  slug: district.slug,
} ) );
