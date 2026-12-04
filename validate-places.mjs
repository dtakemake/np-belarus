import { readFile } from "node:fs/promises";
import { slugifyString } from "./src/shared/lib/transliteration.ts";

const placeTypes = new Set( [
  "city",
  "town",
  "village",
  "hamlet",
  "isolated_dwelling",
] );

function isRecord ( value ) {
  return typeof value === "object" && value !== null && !Array.isArray( value );
}

function isStringRecord ( value ) {
  return isRecord( value ) && Object.values( value ).every( ( v ) => typeof v === "string" );
}

function isPlaceNames ( value ) {
  if ( !isRecord( value ) ) return false;

  for ( const [ key, field ] of Object.entries( value ) ) {
    if ( key === "prefix" ) {
      if ( !isStringRecord( field ) ) return false;
    } else if ( typeof field !== "string" ) {
      return false;
    }
  }

  return true;
}

function isPlace ( value ) {
  if ( !isRecord( value ) ) return false;
  if ( typeof value.id !== "number" ) return false;
  if ( typeof value.lon !== "number" ) return false;
  if ( typeof value.lat !== "number" ) return false;
  if ( typeof value.regionId !== "number" ) return false;
  if ( typeof value.districtId !== "number" ) return false;
  if ( value.subdistrictId !== undefined && typeof value.subdistrictId !== "number" ) return false;
  if ( typeof value.place !== "string" || !placeTypes.has( value.place ) ) return false;
  if ( !isRecord( value.names ) || !isPlaceNames( value.names ) ) return false;
  if ( typeof value.names.ru !== "string" || value.names.ru.trim().length === 0 ) return false;
  if ( typeof value.slug !== "string" || value.slug !== slugifyString( value.names.ru ) ) return false;
  if ( typeof value.names.ruLemma !== "string" ) return false;
  if ( value.address !== undefined && !isStringRecord( value.address ) ) return false;
  if ( value.population !== undefined && typeof value.population !== "string" ) return false;

  return true;
}

const data = JSON.parse( await readFile( "src/data/np-places.json", "utf8" ) );

if ( !Array.isArray( data ) ) {
  throw new TypeError( "src/data/np-places.json должен содержать JSON-массив" );
}

const invalid = data.findIndex( ( item ) => !isPlace( item ) );

if ( invalid !== -1 ) {
  throw new TypeError( `Некорректная запись в src/data/np-places.json (индекс ${ invalid })` );
}

console.log( `src/data/np-places.json: ${ data.length } записей, структура корректна` );
