import { parseEWKB } from "drizzle-orm/pg-core/columns/postgis_extension/utils";
import { customType } from "drizzle-orm/pg-core";

/**
 * Точка в координатах WGS84.
 * Порядок полей соответствует PostGIS: longitude — X, latitude — Y.
 */
export type GeoPoint = {
  /** Долгота в десятичных градусах */
  longitude: number;
  /** Широта в десятичных градусах */
  latitude: number;
};

/**
 * Тип колонки `geography(point, 4326)` для Drizzle.
 *
 * Требует расширения PostGIS в целевой базе:
 * `CREATE EXTENSION IF NOT EXISTS postgis;` — до создания таблицы.
 *
 * В drizzle-orm@0.45.x `geography` не экспортируется из pg-core,
 * поэтому тип объявлен через `customType`.
 * ВАЖНО: порядок координат в PostGIS — (longitude, latitude).
 */
export const geographyPoint = customType<{
  data: GeoPoint;
  driverData: string;
}>( {
  dataType () {
    return "geography(point, 4326)";
  },
  fromDriver ( value: string ): GeoPoint {
    const [ longitude, latitude ] = parseEWKB( value );
    return { longitude, latitude };
  },
  toDriver ( value: GeoPoint ): string {
    return `SRID=4326;POINT(${ value.longitude } ${ value.latitude })`;
  },
} );
