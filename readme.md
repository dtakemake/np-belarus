# np-belarus

Набор данных и схем для PostgreSQL по населённым пунктам и административному
делению Беларуси.

Репозиторий решает две задачи:

1. **Генерация данных** — из OSM-выгрузки (`*.osm.pbf`) собирается
   `src/data/np-locations.json` со списком населённых пунктов. Каждый пункт
   обогащается идентификаторами области (`regionId`), района (`districtId`)
   и сельсовета (`subdistrictId`), а также нормализованными именами
   (`names`, включая русские леммы `names.ruLemma`), адресом (`address`) и
   населением (`population`). В JSON попадают только пункты с русским именем
   (`name:ru`). Справочники `np-regions.json`, `np-districts.json` и
   `np-subdistricts.json` используются для разрешения административных
   идентификаторов.

2. **Пакет для PostgreSQL** — Drizzle-схемы таблиц (`np_regions`,
   `np_districts`, `np_subdistricts`, `np_locations`) и готовые seed-массивы,
   смапленные из JSON в строки таблиц. Пакет публикуется в npm и
   используется как источник схемы и данных для сидирования базы. В таблицу
   `np_locations` лемма `names.ruLemma` записывается в обязательную колонку
   `name_ru_lemma`, а `population` — в nullable-колонку `population` типа
   `integer`. Координаты из JSON (`lon`/`lat`) конвертируются в единую колонку
   `geolocation` типа `geography(point, 4326)`; для неё объявлен GiST-индекс
   `np_locations_geolocation_gist_idx`. Для поиска по фрагменту леммы в схеме
   также объявлен GIN индекс с триграммным операторным классом `gin_trgm_ops`.

## Настройка PostgreSQL

GIN-индекс для `np_locations.name_ru_lemma` использует операторный класс
`gin_trgm_ops`, который предоставляет расширение PostgreSQL `pg_trgm`.
Триграммы формируются и хранятся внутри индекса: отдельная колонка для них
не создаётся и менять структуру данных или seed-массивов для этого не нужно.

Перед тем как применять Drizzle-схему или иным способом создавать таблицу
`np_locations` с этим индексом, подключитесь именно к целевой базе данных и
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

Само определение индекса находится в Drizzle-схеме `np_locations`, но схема
пакета не включает `pg_trgm` автоматически. Если расширение не установлено,
PostgreSQL не сможет создать индекс с операторным классом `gin_trgm_ops`.
Настройку расширения необходимо выполнить до создания этого индекса.

Триграммный индекс предназначен, в частности, для запросов с поиском подстроки
через `LIKE` или `ILIKE`, например:

```sql
SELECT *
FROM np_locations
WHERE name_ru_lemma ILIKE '%минск%';
```

### Геоданные и PostGIS

Колонка `np_locations.geolocation` имеет тип `geography(point, 4326)`,
который предоставляет расширение PostgreSQL PostGIS. Перед созданием таблицы
`np_locations` подключитесь к целевой базе и включите расширение:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Расширение устанавливается для каждой базы данных отдельно и требует прав
на создание расширений (как и `pg_trgm` выше). Тип колонки и соответствующий
GiST-индекс `np_locations_geolocation_gist_idx` объявлены в Drizzle-схеме
`np_locations`; схема пакета не включает PostGIS автоматически.

Гео-запросы выполняются через функции PostGIS, например поиск точек
в радиусе (в метрах) от заданных координат:

```ts
import { sql } from "drizzle-orm";
import { locations } from "np-belarus/schema";

const results = await db
  .select()
  .from(locations)
  .where(sql`
    ST_DWithin(
      ${locations.geolocation},
      ST_MakePoint(27.5618, 53.9024)::geography,
      5000
    )
  `);
```

Внимание: порядок координат в `ST_MakePoint` — `(longitude, latitude)`.
Если в SQL нужны отдельные долгота и широта, их можно извлечь из точки:

```sql
SELECT
  ST_X(geolocation::geometry) AS lon,
  ST_Y(geolocation::geometry) AS lat
FROM np_locations;
```

**Ломающее изменение:** колонки `lon` и `lat` удалены из `np_locations` —
вместо них используется `geolocation`. Потребителям, обновляющим версию
пакета, потребуется пересоздать таблицу или выполнить миграцию, переносящую
`lon`/`lat` в `geography` (например, `ST_MakePoint(lon, lat)::geography`).

Для очень коротких фрагментов поиска (например, одного-двух символов) индекс
может быть малоэффективен: в шаблоне может не оказаться достаточного количества
триграмм для быстрого отбора строк.

### Поиск по схожести через Drizzle

Для фильтрации по числовому порогу схожести можно вызвать PostgreSQL-функцию
`similarity()` через Drizzle `sql`:

```ts
import { desc, sql } from "drizzle-orm";
import { locations } from "np-belarus/schema";

const searchLemma = "минск";
const score = sql<number>`
  similarity(${locations.nameRuLemma}, ${searchLemma})
`;

const results = await db
  .select({
    id: locations.id,
    nameRu: locations.nameRu,
    similarity: score,
  })
  .from(locations)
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
    similarity(${locations.nameRuLemma}, ${searchLemma})
  `;

  return tx
    .select({
      id: locations.id,
      nameRu: locations.nameRu,
      similarity: score,
    })
    .from(locations)
    .where(sql`
      ${locations.nameRuLemma} % ${searchLemma}
      AND similarity(${locations.nameRuLemma}, ${searchLemma}) > 0.4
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

### Реляции и вложенные выборки

`np-belarus/schema` содержит только таблицы — relations не включены
в него по умолчанию, чтобы не навязывать свой вариант связей.
Готовые relations лежат в `np-belarus/relations` и подключаются
опционально: их можно смешать с собственными relations потребителя
в schema-объекте при создании `drizzle()`:

```ts
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "np-belarus/schema";
import {
  districtsRelations,
  locationsRelations,
  regionsRelations,
  subdistrictsRelations,
} from "np-belarus/relations";
import { myCustomRelations } from "./my-relations.js";

const db = drizzle( connectionString, {
  schema: {
    ...schema,
    regionsRelations,
    districtsRelations,
    subdistrictsRelations,
    locationsRelations,
    myCustomRelations, // свои relations — рядом, конфликтов нет
  },
} );
```

Без этого `with` в `db.query.*` работать не будет.

**1. Основная выборка: область → районы → точки** (сельсовет приезжает
в каждой точке, если он есть):

```ts
const regions = await db.query.regions.findMany( {
  with: {
    districts: {
      with: {
        locations: { with: { subdistrict: true } },
      },
    },
  },
} );
```

**2. Область → районы → сельсоветы:**

```ts
const regions = await db.query.regions.findMany( {
  with: { districts: { with: { subdistricts: true } } },
} );
```

**3. Сельсовет → точки:**

```ts
const subdistricts = await db.query.subdistricts.findMany( {
  with: { locations: true },
} );
```

**4. Точка → район + область + сельсовет:**

```ts
const locations = await db.query.locations.findMany( {
  with: {
    district: true,
    region: true,
    subdistrict: true, // null, если точка не привязана к сельсовету
  },
} );
```

Нюанс: точки без `subdistrictId` видны через `districts.locations`,
но не через `subdistricts.locations` — у них просто нет «матери»
сельсовета для связи.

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
index.ts                  — точка входа генератора (npm run locations)
validate-locations.mjs       — валидатор структуры np-locations.json
src/
  app/index.ts            — пайплайн PBF → JSON
  data/                   — JSON-данные и исходный OSM PBF
  schema/                 — Drizzle-схемы таблиц и тип колонки geography
  seed/                   — seed-массивы для вставки в БД
  shared/lib/             — загрузка справочников, правки тегов, маппинг полей
  types/                  — TypeScript-типы (Location, строки таблиц)
```

## Команды
| Команда | Что делает |
|---|---|
| `npm run locations` | Запускает `index.ts`: читает `src/data/belarus-261127.osm.pbf`, оставляет населённые пункты Беларуси с `name:ru`, добавляет `names.ruLemma`, резолвит административные идентификаторы и записывает `src/data/np-locations.json` |
| `npm run validate` | Проверяет структуру `src/data/np-locations.json`, включая обязательные `names.ru` и `names.ruLemma`, а также типы полей `address` и `population` |
| `npm run build` | `locations` + `validate` — полная перегенерация данных с проверкой |
| `npm run typecheck` | `tsc --noEmit` — проверка типов без сборки |
| `npm run build:package` | Очищает `dist/` и компилирует `src/` через `tsconfig.package.json` в JS + `.d.ts` для публикации |
| `npm run prepack` | Автоматически вызывается npm при `npm pack`/`npm publish`; запускает `build:package` |
