import { relations } from "drizzle-orm";
import { districts } from "../schema/districts.js";
import { locations } from "../schema/locations.js";
import { regions } from "../schema/regions.js";
import { subdistricts } from "../schema/subdistricts.js";

/**
 * Связи drizzle для вложенных выборок `with`. На DDL не влияют —
 * нужны только в schema-объекте при создании `drizzle()`.
 *
 * Канонические паттерны:
 * - область → районы → точки (с сельсоветом, если есть):
 *   `regions.findMany( { with: { districts: { with: { locations: { with: { subdistrict: true } } } } } } )`
 * - область → районы → сельсоветы:
 *   `regions.findMany( { with: { districts: { with: { subdistricts: true } } } } )`
 * - сельсовет → точки: `subdistricts.findMany( { with: { locations: true } } )`
 * - точка → район + область + сельсовет:
 *   `locations.findMany( { with: { district: true, region: true, subdistrict: true } } )`
 */

/** Область → её районы. */
export const regionsRelations = relations( regions, ( { many } ) => ( {
  districts: many( districts ),
} ) );

/** Район → область, сельсоветы и населённые пункты. */
export const districtsRelations = relations( districts, ( { one, many } ) => ( {
  region: one( regions, {
    fields: [ districts.regionId ],
    references: [ regions.id ],
  } ),
  subdistricts: many( subdistricts ),
  locations: many( locations ),
} ) );

/**
 * Сельсовет → район и населённые пункты.
 * Связь с районом составная: `(regionId, districtId)` —
 * район уникален только внутри своей области.
 */
export const subdistrictsRelations = relations( subdistricts, ( { one, many } ) => ( {
  district: one( districts, {
    // составной FK: массивы fields/references для composite key
    fields: [ subdistricts.regionId, subdistricts.districtId ],
    references: [ districts.regionId, districts.id ],
  } ),
  locations: many( locations ),
} ) );

/**
 * Населённый пункт → область, район и сельсовет.
 * - `region` — прямой join по `regionId`; прямого FK в БД нет,
 *   консистентность гарантирована составным FK через `district`.
 * - `district` и `subdistrict` — составные FK (массивы fields/references).
 * - `subdistrict` опционален: у части точек `subdistrictId` равен NULL,
 *   тогда связь возвращает `null`.
 */
export const locationsRelations = relations( locations, ( { one } ) => ( {
  region: one( regions, {
    fields: [ locations.regionId ],
    references: [ regions.id ],
  } ),
  district: one( districts, {
    fields: [ locations.regionId, locations.districtId ],
    references: [ districts.regionId, districts.id ],
  } ),
  subdistrict: one( subdistricts, {
    fields: [ locations.regionId, locations.districtId, locations.subdistrictId ],
    references: [ subdistricts.regionId, subdistricts.districtId, subdistricts.id ],
  } ),
} ) );
