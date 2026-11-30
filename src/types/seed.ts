import type { PlaceType } from "../schema/places.js";

export interface RegionSeed {
  id: number;
  "addr:region": string;
  "addr:region:be": string;
  "addr:region:ru": string;
}

export interface DistrictSeed {
  id: number;
  regionId: number;
  "addr:district": string;
  "addr:district:be": string;
  "addr:district:ru": string;
}

export interface SubdistrictSeed {
  id: number;
  regionId: number;
  districtId: number;
  "addr:subdistrict": string;
  "addr:subdistrict:be": string;
  "addr:subdistrict:ru": string;
}

export interface PlaceSeed {
  id: number;
  lon: number;
  lat: number;
  regionId: number;
  districtId: number;
  subdistrictId?: number;
  "addr:city"?: string;
  "addr:country"?: string;
  "is_in:country"?: string;
  "is_in:country_code"?: string;
  name?: string;
  "name:be"?: string;
  "name:ru"?: string;
  "name:prefix"?: string;
  "name:prefix:be"?: string;
  "name:prefix:ru"?: string;
  place: PlaceType;
}