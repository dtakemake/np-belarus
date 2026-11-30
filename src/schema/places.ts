import { foreignKey, integer, pgEnum, pgTable, text, doublePrecision } from "drizzle-orm/pg-core";
import { districts } from "./districts.js";
import { subdistricts } from "./subdistricts.js";

export const placeTypeValues = [
  "city",
  "town",
  "village",
  "hamlet",
  "isolated_dwelling",
] as const;

export type PlaceType = ( typeof placeTypeValues )[ number ];

export const placeTypeEnum = pgEnum( "np_place_type", [ ...placeTypeValues ] );

export const places = pgTable(
  "np_places",
  {
    id: integer( "id" ).primaryKey(),
    lon: doublePrecision( "lon" ).notNull(),
    lat: doublePrecision( "lat" ).notNull(),
    regionId: integer( "region_id" ).notNull(),
    districtId: integer( "district_id" ).notNull(),
    subdistrictId: integer( "subdistrict_id" ),
    "addr:city": text( "addr:city" ),
    "addr:country": text( "addr:country" ),
    "is_in:country": text( "is_in:country" ),
    "is_in:country_code": text( "is_in:country_code" ),
    name: text( "name" ),
    "name:be": text( "name:be" ),
    "name:ru": text( "name:ru" ),
    "name:prefix": text( "name:prefix" ),
    "name:prefix:be": text( "name:prefix:be" ),
    "name:prefix:ru": text( "name:prefix:ru" ),
    place: placeTypeEnum( "place" ).notNull(),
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
  ],
);