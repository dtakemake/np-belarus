import { readFile } from "node:fs/promises";
import { slugify } from "transliteration";
import { isRecord } from "./src/shared/lib/is-record.ts";
import { locationTypes } from "./src/shared/lib/location-types.ts";

function isStringRecord ( value ) {
  return isRecord( value ) && Object.values( value ).every( ( v ) => typeof v === "string" );
}

function isLocationNames ( value ) {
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

function isLocation ( value ) {
  if ( !isRecord( value ) ) return false;
  if ( typeof value.id !== "number" ) return false;
  if ( typeof value.lon !== "number" ) return false;
  if ( typeof value.lat !== "number" ) return false;
  if ( typeof value.regionId !== "number" ) return false;
  if ( typeof value.districtId !== "number" ) return false;
  if ( value.subdistrictId !== undefined && typeof value.subdistrictId !== "number" ) return false;
  if ( typeof value.locationType !== "string" || !locationTypes.includes( value.locationType ) ) return false;
  if ( !isRecord( value.names ) || !isLocationNames( value.names ) ) return false;
  if ( typeof value.names.ru !== "string" || value.names.ru.trim().length === 0 ) return false;
  if ( typeof value.slug !== "string" || value.slug !== slugify( value.names.ru ) ) return false;
  if ( typeof value.names.ruLemma !== "string" ) return false;
  if ( value.address !== undefined && !isStringRecord( value.address ) ) return false;
  if ( value.population !== undefined && ( typeof value.population !== "number" || !Number.isInteger( value.population ) ) ) return false;

  return true;
}

const data = JSON.parse( await readFile( "src/data/np-locations.json", "utf8" ) );

if ( !Array.isArray( data ) ) {
  throw new TypeError( "src/data/np-locations.json должен содержать JSON-массив" );
}

const invalid = data.findIndex( ( item ) => !isLocation( item ) );

if ( invalid !== -1 ) {
  throw new TypeError( `Некорректная запись в src/data/np-locations.json (индекс ${ invalid })` );
}

console.log( `src/data/np-locations.json: ${ data.length } записей, структура корректна` );
