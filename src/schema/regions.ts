import { boolean, integer, pgTable, text } from "drizzle-orm/pg-core";

/**
 * Области Беларуси (включая Минск как отдельную запись с id = 0).
 * Имена хранятся в трёх вариантах: `name` — по умолчанию/белорусская орфография,
 * `nameBe` — белорусский, `nameRu` — русский.
 */
export const regions = pgTable( "np_regions", {
  /** Числовой идентификатор области, совпадает с id в np-regions.json */
  id: integer( "id" ).primaryKey(),
  /** Название области (вариант по умолчанию) */
  name: text( "name" ).notNull(),
  /** Название области на белорусском языке */
  nameBe: text( "name_be" ).notNull(),
  /** Название области на русском языке */
  nameRu: text( "name_ru" ).notNull(),
  /** Slug, созданный из русского названия области */
  slug: text( "slug" ).notNull(),
  /** В архиве: отсутствовала в данных при последнем сидировании */
  archived: boolean( "archived" ).notNull().default( false ),
} );
