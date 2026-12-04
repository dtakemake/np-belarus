import type { PlaceType } from "../schema/places.js";

export type { PlaceType };

export interface PlaceNames {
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

export interface PlaceAddress {
  city?: string;
  country?: string;
}

export interface Place {
  id: number;
  lon: number;
  lat: number;
  regionId: number;
  districtId: number;
  subdistrictId?: number;
  place: PlaceType;
  slug: string;
  names: PlaceNames;
  address?: PlaceAddress;
  population?: string;
}
