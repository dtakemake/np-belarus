import type { LocationType } from "../schema/locations.js";

export type { LocationType };

export interface LocationNames {
  default?: string;
  be?: string;
  ru?: string;
  ruLemma: string;
  prefix?: {
    default?: string;
    be?: string;
    ru?: string;
  };
}

export interface LocationAddress {
  city?: string;
  country?: string;
}

export interface Location {
  id: number;
  lon: number;
  lat: number;
  regionId: number;
  districtId: number;
  subdistrictId?: number;
  locationType: LocationType;
  slug: string;
  names: LocationNames;
  address?: LocationAddress;
  population?: number;
}
