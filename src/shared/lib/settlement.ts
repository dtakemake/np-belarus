export const settlementTypes = new Set( [
  /**
   * значения тега OpenStreetMap place
   * @see https://wiki.openstreetmap.org/wiki/Key:place
   */
  "city", // город
  "town", // небольшой город или поселок
  "village", // деревня или село
  "hamlet", // маленькая деревня, хутор или небольшой населенный пункт
  "isolated_dwelling" // отдельно стоящее жильё или усадьба вне основного населённого пункта
] );

export const keptTags = new Set<string>( [
  "addr:city",
  "addr:country",
  // "addr:district", // район
  // "addr:district:be",
  // "addr:district:ru",
  // "addr:housenumber",
  // "addr:postcode",
  // "addr:region", // область
  // "addr:region:be",
  // "addr:region:ru",
  "addr:subdistrict",
  "is_in:country",
  "is_in:country_code",
  'name',
  'name:be',
  'name:ru',
  'name:prefix',
  'name:prefix:be',
  'name:prefix:ru',
  'place',
  "type"
] );

export interface SettlementItem {
  id: number;
  lon: number;
  lat: number;
  tags: Record<string, unknown>;
}

/** Checks whether a value is a non-array object. */
function isRecord ( value: unknown ): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray( value );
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
