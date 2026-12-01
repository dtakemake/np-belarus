import type {
  PlaceAddress,
  PlaceIsIn,
  PlaceNames,
} from "../../types/place.ts";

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

const isInFields: FieldMapping = [
  [ "is_in:country", "country" ],
  [ "is_in:country_code", "countryCode" ],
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

export function buildPlaceFields (
  tags: Record<string, unknown>,
): { names?: PlaceNames; address?: PlaceAddress; isIn?: PlaceIsIn } {
  const result: { names?: PlaceNames; address?: PlaceAddress; isIn?: PlaceIsIn } = {};

  const names = pickStrings( tags, nameFields );
  const prefix = pickStrings( tags, prefixFields );

  if ( names !== undefined || prefix !== undefined ) {
    result.names = {
      ...names,
      ...( prefix === undefined ? {} : { prefix } ),
    } as PlaceNames;
  }

  const address = pickStrings( tags, addressFields );
  if ( address !== undefined ) {
    result.address = address as PlaceAddress;
  }

  const isIn = pickStrings( tags, isInFields );
  if ( isIn !== undefined ) {
    result.isIn = isIn as PlaceIsIn;
  }

  return result;
}
