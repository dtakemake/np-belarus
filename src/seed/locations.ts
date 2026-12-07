import locationsData from "../data/np-locations.json" with { type: "json" };
import type { Location } from "../types/location.js";
import type { NewLocation } from "../types/tables.js";

/**
 * Данные для сидирования таблицы `np_locations`.
 * Разворачивает вложенные `names`/`names.prefix` из np-locations.json
 * в плоские колонки `name*`/`namePrefix*`; адрес в таблицу не попадает.
 */
export const locationsSeed: NewLocation[] = ( locationsData as Location[] ).map( ( location ) => ( {
  id: location.id,
  geolocation: {
    longitude: location.lon,
    latitude: location.lat,
  },
  regionId: location.regionId,
  districtId: location.districtId,
  ...( location.subdistrictId === undefined ? {} : { subdistrictId: location.subdistrictId } ),
  locationType: location.locationType,
  slug: location.slug,
  name: location.names?.default,
  nameBe: location.names?.be,
  nameRu: location.names?.ru,
  nameRuLemma: location.names.ruLemma,
  namePrefix: location.names?.prefix?.default,
  namePrefixBe: location.names?.prefix?.be,
  namePrefixRu: location.names?.prefix?.ru,
  population: location.population,
} ) );
