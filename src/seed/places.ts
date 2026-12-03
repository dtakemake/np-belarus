import placesData from "../data/np-places.json" with { type: "json" };
import type { Place } from "../types/place.js";
import type { NewPlace } from "../types/tables.js";

/**
 * Данные для сидирования таблицы `np_places`.
 * Разворачивает вложенные `names`/`names.prefix` из np-places.json
 * в плоские колонки `name*`/`namePrefix*`; поля `address` и `population`
 * в таблицу не попадают.
 */
export const placesSeed: NewPlace[] = ( placesData as Place[] ).map( ( place ) => ( {
  id: place.id,
  lon: place.lon,
  lat: place.lat,
  regionId: place.regionId,
  districtId: place.districtId,
  ...( place.subdistrictId === undefined ? {} : { subdistrictId: place.subdistrictId } ),
  place: place.place,
  name: place.names?.default,
  nameBe: place.names?.be,
  nameRu: place.names?.ru,
  namePrefix: place.names?.prefix?.default,
  namePrefixBe: place.names?.prefix?.be,
  namePrefixRu: place.names?.prefix?.ru,
} ) );
