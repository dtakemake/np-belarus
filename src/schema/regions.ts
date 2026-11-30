import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const regions = pgTable( "np_regions", {
  id: integer( "id" ).primaryKey(),
  "addr:region": text( "addr:region" ).notNull(),
  "addr:region:be": text( "addr:region:be" ).notNull(),
  "addr:region:ru": text( "addr:region:ru" ).notNull(),
} );