import regionData from "../data/np-regions.json" with { type: "json" };
import type { NewRegion } from "../types/tables.js";

/**
 * Данные для сидирования таблицы `np_regions`.
 * Маппит ключи `addr:region*` из np-regions.json в колонки `name`/`nameBe`/`nameRu`.
 */
export const regionsSeed: NewRegion[] = regionData.map( ( region ) => ( {
  id: region.id,
  name: region[ "addr:region" ],
  nameBe: region[ "addr:region:be" ],
  nameRu: region[ "addr:region:ru" ],
  slug: region.slug,
} ) );
