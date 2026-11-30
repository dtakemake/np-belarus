import { foreignKey, integer, pgTable, text, unique } from "drizzle-orm/pg-core";
import { regions } from "./regions.js";

export const districts = pgTable(
  "np_districts",
  {
    id: integer( "id" ).primaryKey(),
    regionId: integer( "region_id" )
      .notNull()
      .references( () => regions.id ),
    "addr:district": text( "addr:district" ).notNull(),
    "addr:district:be": text( "addr:district:be" ).notNull(),
    "addr:district:ru": text( "addr:district:ru" ).notNull(),
  },
  ( table ) => [
    unique( "np_districts_region_id_id_unique" ).on( table.regionId, table.id ),
  ],
);