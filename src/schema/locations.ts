import { foreignKey, index, integer, pgEnum, pgTable, text, varchar, boolean, bigint } from "drizzle-orm/pg-core";
import { locationTypes, type LocationType } from "../shared/lib/location-types.js";
import { districts } from "./districts.js";
import { geographyPoint } from "./geography-point.js";
import { subdistricts } from "./subdistricts.js";

export type { LocationType };

export const locationTypeEnum = pgEnum( "np_location_type", [ ...locationTypes ] );

/**
 * Населённые пункты Беларуси. Каждая запись ссылается на область, район
 * и (опционально) сельсовет через составные внешние ключи — это гарантирует,
 * что `districtId` принадлежит `regionId`, а `subdistrictId` — выбранному
 * району.
 *
 * Колонка `geolocation` имеет тип `geography(point, 4326)` и требует
 * расширения PostGIS в целевой базе (`CREATE EXTENSION postgis`).
 */
export const locations = pgTable(
  "np_locations",
  {
    /** Идентификатор элемента OSM, совпадает с id в np-locations.json */
    // если ID гарантированно меньше 2^53, можно использовать number
    id: bigint( "id", { mode: "number" } ).primaryKey(),
    /** Географическая точка населённого пункта (WGS84, SRID 4326) */
    geolocation: geographyPoint( "geolocation" ).notNull(),
    /** Идентификатор области (вместе с districtId образует составной FK) */
    regionId: integer( "region_id" ).notNull(),
    /** Идентификатор района внутри области */
    districtId: integer( "district_id" ).notNull(),
    /** Идентификатор сельсовета внутри района (может отсутствовать) */
    subdistrictId: integer( "subdistrict_id" )
      .references( () => subdistricts.id, { onDelete: "set null" } ),
    /** Тип населённого пункта по классификации OSM `place` */
    locationType: locationTypeEnum( "location_type" ).notNull(),
    /** Название населённого пункта (вариант по умолчанию) */
    name: text( "name" ),
    /** Название на белорусском языке */
    nameBe: text( "name_be" ),
    /** Название на русском языке */
    nameRu: text( "name_ru" ),
    /** Slug, созданный из русского названия */
    slug: varchar( "slug", { length: 512 } ).notNull(),
    /** Лемма русского названия */
    nameRuLemma: text( "name_ru_lemma" ).notNull(),
    /** Префикс типа поселения, например «горад»/«город» (вариант по умолчанию) */
    namePrefix: text( "name_prefix" ),
    /** Префикс на белорусском языке */
    namePrefixBe: text( "name_prefix_be" ),
    /** Префикс на русском языке */
    namePrefixRu: text( "name_prefix_ru" ),
    /** Население по данным OSM */
    population: integer( "population" ),
    /** В архиве: отсутствовала в данных при последнем сидировании */
    archived: boolean( "archived" ).notNull().default( false ),
  },
  ( table ) => [
    foreignKey( {
      name: "np_locations_region_district_fk",
      columns: [ table.regionId, table.districtId ],
      foreignColumns: [ districts.regionId, districts.id ],
    } ).onDelete( "cascade" ),
    foreignKey( {
      name: "np_locations_region_district_subdistrict_fk",
      columns: [ table.regionId, table.districtId, table.subdistrictId ],
      foreignColumns: [ subdistricts.regionId, subdistricts.districtId, subdistricts.id ],
    } ),
    index( "np_locations_name_ru_lemma_gin_idx" ).using(
      "gin",
      table.nameRuLemma.op( "gin_trgm_ops" ),
    ),
    index( "np_locations_geolocation_gist_idx" ).using(
      "gist",
      table.geolocation,
    ),
  ],
);
