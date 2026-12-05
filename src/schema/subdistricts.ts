import { boolean, foreignKey, integer, pgTable, text, unique } from "drizzle-orm/pg-core";
import { districts } from "./districts.js";

/**
 * Сельсоветы (подрайоны) Беларуси. Каждый сельсовет привязан к конкретному
 * району внутри области; тройка `(regionId, districtId, id)` уникальна и
 * используется в составном внешнем ключе таблицы `np_locations`.
 */
export const subdistricts = pgTable(
  "np_subdistricts",
  {
    /** Числовой идентификатор сельсовета, совпадает с id в np-subdistricts.json */
    id: integer( "id" ).primaryKey(),
    /** Идентификатор области */
    regionId: integer( "region_id" ).notNull(),
    /** Идентификатор района внутри области */
    districtId: integer( "district_id" ).notNull(),
    /** Название сельсовета (вариант по умолчанию) */
    name: text( "name" ).notNull(),
    /** Название сельсовета на белорусском языке */
    nameBe: text( "name_be" ).notNull(),
    /** Название сельсовета на русском языке */
    nameRu: text( "name_ru" ).notNull(),
    /** Slug, созданный из русского названия сельсовета */
    slug: text( "slug" ).notNull(),
    /** В архиве: отсутствовала в данных при последнем сидировании */
    archived: boolean( "archived" ).notNull().default( false ),
  },
  ( table ) => [
    foreignKey( {
      name: "np_subdistricts_region_district_fk",
      columns: [ table.regionId, table.districtId ],
      foreignColumns: [ districts.regionId, districts.id ],
    } ).onDelete( "cascade" ),
    unique( "np_subdistricts_region_district_id_unique" ).on(
      table.regionId,
      table.districtId,
      table.id,
    ),
  ],
);
