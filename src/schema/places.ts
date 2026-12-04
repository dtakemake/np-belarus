import { foreignKey, index, integer, pgEnum, pgTable, text, doublePrecision, varchar } from "drizzle-orm/pg-core";
import { districts } from "./districts.js";
import { subdistricts } from "./subdistricts.js";

/** Допустимые значения тега OpenStreetMap `place` для населённых пунктов. */
export const placeTypeValues = [
  "city",
  "town",
  "village",
  "hamlet",
  "isolated_dwelling",
] as const;

export type PlaceType = ( typeof placeTypeValues )[ number ];

export const placeTypeEnum = pgEnum( "np_place_type", [ ...placeTypeValues ] );

/**
 * Населённые пункты Беларуси. Каждая запись ссылается на область, район
 * и (опционально) сельсовет через составные внешние ключи — это гарантирует,
 * что `districtId` принадлежит `regionId`, а `subdistrictId` — выбранному
 * району.
 */
export const places = pgTable(
  "np_places",
  {
    /** Идентификатор элемента OSM, совпадает с id в np-places.json */
    id: integer( "id" ).primaryKey(),
    /** Долгота в десятичных градусах (WGS84) */
    lon: doublePrecision( "lon" ).notNull(),
    /** Широта в десятичных градусах (WGS84) */
    lat: doublePrecision( "lat" ).notNull(),
    /** Идентификатор области (вместе с districtId образует составной FK) */
    regionId: integer( "region_id" ).notNull(),
    /** Идентификатор района внутри области */
    districtId: integer( "district_id" ).notNull(),
    /** Идентификатор сельсовета внутри района (может отсутствовать) */
    subdistrictId: integer( "subdistrict_id" ),
    /** Тип населённого пункта по классификации OSM `place` */
    place: placeTypeEnum( "place" ).notNull(),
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
    population: varchar( "population", { length: 12 } ),
  },
  ( table ) => [
    foreignKey( {
      name: "np_places_region_district_fk",
      columns: [ table.regionId, table.districtId ],
      foreignColumns: [ districts.regionId, districts.id ],
    } ),
    foreignKey( {
      name: "np_places_region_district_subdistrict_fk",
      columns: [ table.regionId, table.districtId, table.subdistrictId ],
      foreignColumns: [ subdistricts.regionId, subdistricts.districtId, subdistricts.id ],
    } ),
    index( "np_places_name_ru_lemma_gin_idx" ).using(
      "gin",
      table.nameRuLemma.op( "gin_trgm_ops" ),
    ),
  ],
);
