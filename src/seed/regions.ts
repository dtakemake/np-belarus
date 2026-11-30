import regionData from "../../data/np-regions.json" with { type: "json" };
import type { RegionSeed } from "../types/seed.js";

export const regionsSeed: RegionSeed[] = regionData;