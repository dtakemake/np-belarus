# np-belarus

Набор данных и схем для PostgreSQL по населённым пунктам и административному
делению Беларуси.

Репозиторий решает две задачи:

1. **Генерация данных** — из OSM-выгрузки (`*.osm.pbf`) собирается
   `src/data/np-places.json` со списком населённых пунктов. Каждый пункт
   обогащается идентификаторами области (`regionId`), района (`districtId`)
   и сельсовета (`subdistrictId`), а также нормализованными именами
   (`names`, включая русские леммы `names.ruLemma`), адресом (`address`) и
   населением (`population`). В JSON попадают только пункты с русским именем
   (`name:ru`). Справочники `np-regions.json`, `np-districts.json` и
   `np-subdistricts.json` используются для разрешения административных
   идентификаторов.

2. **Пакет для PostgreSQL** — Drizzle-схемы таблиц (`np_regions`,
   `np_districts`, `np_subdistricts`, `np_places`) и готовые seed-массивы,
   смапленные из JSON в строки таблиц. Пакет публикуется в npm и
   используется как источник схемы и данных для сидирования базы. В таблицу
   `np_places` лемма `names.ruLemma` записывается в обязательную колонку
   `name_ru_lemma`, а `population` — в nullable-колонку `population` типа
   `varchar(12)`. Для поиска по фрагменту леммы в схеме также объявлен GIN
   индекс с триграммным операторным классом `gin_trgm_ops`.

## Настройка PostgreSQL

GIN-индекс для `np_places.name_ru_lemma` использует операторный класс
`gin_trgm_ops`, который предоставляет расширение PostgreSQL `pg_trgm`.
Триграммы формируются и хранятся внутри индекса: отдельная колонка для них
не создаётся и менять структуру данных или seed-массивов для этого не нужно.

Перед тем как применять Drizzle-схему или иным способом создавать таблицу
`np_places` с этим индексом, подключитесь именно к целевой базе данных и
включите расширение:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
```

Расширение устанавливается отдельно для каждой базы данных. Выполнить команду
нужно один раз в каждой базе, где будет создаваться схема; пользователь
PostgreSQL должен иметь право создавать расширения в этой базе (обычно это
владелец базы или администратор). На управляемых PostgreSQL-сервисах включение
расширения может выполняться через панель управления или иметь дополнительные
ограничения провайдера.

Само определение индекса находится в Drizzle-схеме `np_places`, но схема
пакета не включает `pg_trgm` автоматически. Если расширение не установлено,
PostgreSQL не сможет создать индекс с операторным классом `gin_trgm_ops`.
Настройку расширения необходимо выполнить до создания этого индекса.

Триграммный индекс предназначен, в частности, для запросов с поиском подстроки
через `LIKE` или `ILIKE`, например:

```sql
SELECT *
FROM np_places
WHERE name_ru_lemma ILIKE '%минск%';
```

Для очень коротких фрагментов поиска (например, одного-двух символов) индекс
может быть малоэффективен: в шаблоне может не оказаться достаточного количества
триграмм для быстрого отбора строк.

### Поиск по схожести через Drizzle

Для фильтрации по числовому порогу схожести можно вызвать PostgreSQL-функцию
`similarity()` через Drizzle `sql`:

```ts
import { desc, sql } from "drizzle-orm";
import { places } from "np-belarus/schema";

const searchLemma = "минск";
const score = sql<number>`
  similarity(${places.nameRuLemma}, ${searchLemma})
`;

const results = await db
  .select({
    id: places.id,
    nameRu: places.nameRu,
    similarity: score,
  })
  .from(places)
  .where(sql`${score} > 0.4`)
  .orderBy(desc(score))
  .limit(10);
```

Это условие выражает требование `similarity(name_ru_lemma, searchLemma) > 0.4`,
но само по себе не использует GIN-индекс: PostgreSQL должен вычислить
`similarity()` для строк таблицы. Чтобы индекс участвовал в отборе, используйте
оператор `%`, который проверяет сходство выше настройки
`pg_trgm.similarity_threshold`. Порог оператора по умолчанию — `0.3`; ниже он
временно устанавливается в `0.4` для транзакции. Явное условие с `similarity()`
оставлено, чтобы показать требуемый порог непосредственно в запросе:

```ts
const results = await db.transaction(async (tx) => {
  await tx.execute(
    sql`SET LOCAL pg_trgm.similarity_threshold = 0.4`,
  );

  const score = sql<number>`
    similarity(${places.nameRuLemma}, ${searchLemma})
  `;

  return tx
    .select({
      id: places.id,
      nameRu: places.nameRu,
      similarity: score,
    })
    .from(places)
    .where(sql`
      ${places.nameRuLemma} % ${searchLemma}
      AND similarity(${places.nameRuLemma}, ${searchLemma}) > 0.4
    `)
    .orderBy(desc(score))
    .limit(10);
});
```

`SET LOCAL` действует только до конца текущей транзакции, поэтому изменение
порога не сохраняется для последующих запросов через соединение из пула.
оператор `%` позволяет PostgreSQL использовать GIN-индекс для предварительного
отбора строк, а `similarity()` возвращает числовую оценку для сортировки
результатов.

## Лицензия и атрибуция данных

Исходный код распространяется по лицензии ISC — см. [LICENSE-ISC](./LICENSE-ISC).

Включённые в пакет наборы данных и соответствующие seed-массивы, полученные
из OpenStreetMap, распространяются по Open Database License (ODbL) 1.0.
Полные условия: <https://opendatacommons.org/licenses/odbl/1-0/>.

Атрибуция: «Contains information from OpenStreetMap, which is made available
under the Open Database License (ODbL)» — [OpenStreetMap copyright and license](https://www.openstreetmap.org/copyright).
Для генерации используется выгрузка Беларуси от
[Geofabrik](https://download.geofabrik.de/europe/belarus/index.html).
Машиночитаемые JSON-данные включены в `dist/data/` опубликованного пакета.
Дополнительные сведения о составе и происхождении файлов: [src/data/readme.md](./src/data/readme.md).

## Структура

```
index.ts                  — точка входа генератора (npm run places)
validate-places.mjs       — валидатор структуры np-places.json
src/
  app/index.ts            — пайплайн PBF → JSON
  data/                   — JSON-данные и исходный OSM PBF
  schema/                 — Drizzle-схемы таблиц
  seed/                   — seed-массивы для вставки в БД
  shared/lib/             — загрузка справочников, правки тегов, маппинг полей
  types/                  — TypeScript-типы (Place, строки таблиц)
```

## Команды
| Команда | Что делает |
|---|---|
| `npm run places` | Запускает `index.ts`: читает `src/data/belarus-261127.osm.pbf`, оставляет населённые пункты Беларуси с `name:ru`, добавляет `names.ruLemma`, резолвит административные идентификаторы и записывает `src/data/np-places.json` |
| `npm run validate` | Проверяет структуру `src/data/np-places.json`, включая обязательные `names.ru` и `names.ruLemma`, а также типы полей `address` и `population` |
| `npm run build` | `places` + `validate` — полная перегенерация данных с проверкой |
| `npm run typecheck` | `tsc --noEmit` — проверка типов без сборки |
| `npm run build:package` | Очищает `dist/` и компилирует `src/` через `tsconfig.package.json` в JS + `.d.ts` для публикации |
| `npm run prepack` | Автоматически вызывается npm при `npm pack`/`npm publish`; запускает `build:package` |
