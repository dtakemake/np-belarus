import places from "./src/data/np-places.json" with { type: "json" };

let matchingNames = 0;
let differentNames = 0;

for (const place of places) {
  if (place.names.default === place.names.be) {
    matchingNames++;
  } else {
    differentNames++;
    console.log(
      `id: ${place.id}, default: ${place.names.default}, be: ${place.names.be}`,
    );
  }
}

console.log(`Совпавших названий: ${matchingNames}`);
console.log(`Не совпавших названий: ${differentNames}`);
