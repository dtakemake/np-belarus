export interface Settlement {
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
  "name"?: string;
  "name:be"?: string;
  "name:prefix"?: string;
  "name:prefix:be"?: string;
  "name:prefix:ru"?: string;
  "name:ru"?: string;
  "place"?: "city" | "hamlet" | "isolated_dwelling" | "town" | "village";
}
