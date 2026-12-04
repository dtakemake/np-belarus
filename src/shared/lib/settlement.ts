import { isRecord } from "./is-record.ts";

import { locationTypes } from "./location-types.ts";

export const settlementTypes: ReadonlySet<string> = new Set( locationTypes );

export interface SettlementItem {
  id: number;
  lon: number;
  lat: number;
  tags: Record<string, unknown>;
}

/** Checks whether an OSM item is a Belarusian settlement point. */
export function isSettlementCandidate ( item: unknown ): item is SettlementItem {
  if ( !isRecord( item ) ) return false;
  if ( typeof item.lon !== "number" || typeof item.lat !== "number" ) return false;
  if ( typeof item.id !== "number" ) return false;
  if ( !isRecord( item.tags ) ) return false;

  const { tags } = item;

  return (
    tags[ "addr:country" ] === "BY" &&
    typeof tags.place === "string" &&
    settlementTypes.has( tags.place )
  );
}
