import type { districts } from "../schema/districts.js";
import type { places } from "../schema/places.js";
import type { regions } from "../schema/regions.js";
import type { subdistricts } from "../schema/subdistricts.js";

export type RegionRow = typeof regions.$inferSelect;
export type NewRegion = typeof regions.$inferInsert;

export type DistrictRow = typeof districts.$inferSelect;
export type NewDistrict = typeof districts.$inferInsert;

export type SubdistrictRow = typeof subdistricts.$inferSelect;
export type NewSubdistrict = typeof subdistricts.$inferInsert;

export type PlaceRow = typeof places.$inferSelect;
export type NewPlace = typeof places.$inferInsert;