import { boolean, foreignKey, integer, pgTable, text, unique } from "drizzle-orm/pg-core";
import { regions } from "./regions.js";

/**
 * Районы Беларуси. Каждый район принадлежит области (`regionId`).
 * Пара `(regionId, id)` уникальна и используется в составных внешних ключах
 * таблиц `np_subdistricts` и `np_locations`.
 */
export const districts = pgTable(
  "np_districts",
  {
    /** Числовой идентификатор района, совпадает с id в np-districts.json */
    id: integer( "id" ).primaryKey(),
    /** Идентификатор области, которой принадлежит район */
    regionId: integer( "region_id" )
      .notNull()
      .references( () => regions.id, { onDelete: "cascade" } ),
    /** Название района (вариант по умолчанию) */
    name: text( "name" ).notNull(),
    /** Название района на белорусском языке */
    nameBe: text( "name_be" ).notNull(),
    /** Название района на русском языке */
    nameRu: text( "name_ru" ).notNull(),
    /** Slug, созданный из русского названия района */
    slug: text( "slug" ).notNull(),
    /** В архиве: отсутствовала в данных при последнем сидировании */
    archived: boolean( "archived" ).notNull().default( false ),
  },
  ( table ) => [
    unique( "np_districts_region_id_id_unique" ).on( table.regionId, table.id ),
  ],
);
