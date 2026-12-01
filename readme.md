# np-belarus

Набор данных и схем для PostgreSQL по населённым пунктам и административному
делению Беларуси.

Репозиторий решает две задачи:

1. **Генерация данных** — из OSM-выгрузки (`*.osm.pbf`) собирается
   `src/data/np-places.json` со списком населённых пунктов. Каждый пункт
   обогащается идентификаторами области (`regionId`), района (`districtId`)
   и сельсовета (`subdistrictId`), а также нормализованными именами
   (`names`, `address`, `isIn`). Справочники `np-regions.json`,
   `np-districts.json` и `np-subdistricts.json` используются как источники
   для резолва этих идентификаторов.

2. **Пакет для PostgreSQL** — Drizzle-схемы таблиц (`np_regions`,
   `np_districts`, `np_subdistricts`, `np_places`) и готовые seed-массивы,
   смапленные из JSON в строки таблиц. Пакет публикуется в npm и
   используется как источник схемы и данных для сидирования базы.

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
| `npm run places` | Запускает `index.ts`: читает `src/data/belarus-261127.osm.pbf`, фильтрует населённые пункты Беларуси, резолвит `regionId`/`districtId`/`subdistrictId` и записывает `src/data/np-places.json` |
| `npm run validate` | Проверяет, что `src/data/np-places.json` — массив записей корректной структуры (обязательные числовые поля, `place` из допустимых значений, вложенные `names`/`address`/`isIn`) |
| `npm run build` | `places` + `validate` — полная перегенерация данных с проверкой |
| `npm run typecheck` | `tsc --noEmit` — проверка типов без сборки |
| `npm run build:package` | Очищает `dist/` и компилирует `src/` через `tsconfig.package.json` в JS + `.d.ts` для публикации |
| `npm run prepack` | Автоматически вызывается npm при `npm pack`/`npm publish`; запускает `build:package` |
