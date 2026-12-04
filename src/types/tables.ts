import type { locations } from "../schema/locations.js";
import type { regions } from "../schema/regions.js";
import type { districts } from "../schema/districts.js";
import type { subdistricts } from "../schema/subdistricts.js";

export type RegionRow = typeof regions.$inferSelect;
export type NewRegion = typeof regions.$inferInsert;

export type DistrictRow = typeof districts.$inferSelect;
export type NewDistrict = typeof districts.$inferInsert;

export type SubdistrictRow = typeof subdistricts.$inferSelect;
export type NewSubdistrict = typeof subdistricts.$inferInsert;

export type LocationRow = typeof locations.$inferSelect;
export type NewLocation = typeof locations.$inferInsert;
