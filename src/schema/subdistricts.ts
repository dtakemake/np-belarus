import { foreignKey, integer, pgTable, text, unique } from "drizzle-orm/pg-core";
import { districts } from "./districts.js";

export const subdistricts = pgTable(
  "np_subdistricts",
  {
    id: integer( "id" ).primaryKey(),
    regionId: integer( "region_id" ).notNull(),
    districtId: integer( "district_id" ).notNull(),
    "addr:subdistrict": text( "addr:subdistrict" ).notNull(),
    "addr:subdistrict:be": text( "addr:subdistrict:be" ).notNull(),
    "addr:subdistrict:ru": text( "addr:subdistrict:ru" ).notNull(),
  },
  ( table ) => [
    foreignKey( {
      name: "np_subdistricts_region_district_fk",
      columns: [ table.regionId, table.districtId ],
      foreignColumns: [ districts.regionId, districts.id ],
    } ),
    unique( "np_subdistricts_region_district_id_unique" ).on(
      table.regionId,
      table.districtId,
      table.id,
    ),
  ],
);