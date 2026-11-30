import { readFile, writeFile } from "node:fs/promises";

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const data = JSON.parse(await readFile("data/np-places.json", "utf8"));

if (!Array.isArray(data)) {
  throw new TypeError("dist/np-belarus.json должен содержать JSON-массив");
}

const records = data.filter(isRecord);

// для типа объекта - объединение строковых литеральных типов
const placeValues = [
  ...new Set(
    records
      .map((record) => record.place)
      .filter((value) => typeof value === "string"),
  ),
].sort();

const structuralFields = new Set([
  "id",
  "lon",
  "lat",
  "regionId",
  "districtId",
  "subdistrictId",
]);
const fieldKeys = new Set();

for (const record of records) {
  for (const key of Object.keys(record)) {
    if (!structuralFields.has(key)) {
      fieldKeys.add(key);
    }
  }
}
const settlementFields = [...fieldKeys]
  .sort()
  .map((key) => {
    const type =
      key === "place"
        ? placeValues.map((value) => JSON.stringify(value)).join(" | ") || "never"
        : "string";

    return `  ${JSON.stringify(key)}?: ${type};`;
  });

const lines = [
  "export interface Settlement {",
  "  id: number;",
  "  lon: number;",
  "  lat: number;",
  "  regionId: number;",
  "  districtId: number;",
  "  subdistrictId?: number;",
  ...settlementFields,
  "}",
  "",
];

await writeFile("data/np-places.types.ts", lines.join("\n"), "utf8");
console.log("Создан data/np-places.types.ts");