/**
 * Допустимые значения тега OpenStreetMap `place` для населённых пунктов.
 * @see https://wiki.openstreetmap.org/wiki/Key:place
 */
export const locationTypes = [
  "city", // город
  "town", // небольшой город или поселок
  "village", // деревня или село
  "hamlet", // маленькая деревня, хутор или небольшой населенный пункт
  "isolated_dwelling" // отдельно стоящее жильё или усадьба вне основного населённого пункта
] as const;

export type LocationType = ( typeof locationTypes )[ number ];
