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
   `varchar(12)`.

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
