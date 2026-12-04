import locations from "./src/data/np-locations.json" with { type: "json" };

let matchingNames = 0;
let differentNames = 0;

for (const location of locations) {
  if (location.names.default === location.names.be) {
    matchingNames++;
  } else {
    differentNames++;
    console.log(
      `id: ${location.id}, default: ${location.names.default}, be: ${location.names.be}`,
    );
  }
}

console.log(`Совпавших названий: ${matchingNames}`);
console.log(`Не совпавших названий: ${differentNames}`);
