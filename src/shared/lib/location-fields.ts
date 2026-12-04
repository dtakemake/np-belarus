import type {
  LocationAddress,
  LocationNames,
} from "../../types/location.ts";

type FieldMapping = readonly ( readonly [ tag: string, field: string ] )[];

const nameFields: FieldMapping = [
  [ "name", "default" ],
  [ "name:be", "be" ],
  [ "name:ru", "ru" ],
];

const prefixFields: FieldMapping = [
  [ "name:prefix", "default" ],
  [ "name:prefix:be", "be" ],
  [ "name:prefix:ru", "ru" ],
];

const addressFields: FieldMapping = [
  [ "addr:city", "city" ],
  [ "addr:country", "country" ],
];

function pickStrings (
  tags: Record<string, unknown>,
  mapping: FieldMapping,
): Record<string, string> | undefined {
  const result: Record<string, string> = {};

  for ( const [ tag, field ] of mapping ) {
    const value = tags[ tag ];

    if ( typeof value === "string" ) {
      result[ field ] = value;
    }
  }

  return Object.keys( result ).length > 0 ? result : undefined;
}

export function buildLocationFields (
  tags: Record<string, unknown>,
): { names?: LocationNames; address?: LocationAddress; population?: number } {
  const result: { names?: LocationNames; address?: LocationAddress; population?: number } = {};

  const names = pickStrings( tags, nameFields );
  const prefix = pickStrings( tags, prefixFields );

  if ( names !== undefined || prefix !== undefined ) {
    result.names = {
      ...names,
      ...( prefix === undefined ? {} : { prefix } ),
    } as LocationNames;
  }

  const address = pickStrings( tags, addressFields );
  if ( address !== undefined ) {
    result.address = address as LocationAddress;
  }

  if ( typeof tags.population === "string" && /^\d+$/.test( tags.population ) ) {
    const population = Number( tags.population );

    if ( population <= 2_147_483_647 ) {
      result.population = population;
    }
  }

  return result;
}
