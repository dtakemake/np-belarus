import { readFile } from "node:fs/promises";

/** Loads and validates a JSON array dictionary file. */
export async function loadJsonDictionary<T>(
  path: string,
  isEntry: ( value: unknown ) => value is T,
): Promise<T[]> {
  const data: unknown = JSON.parse( await readFile( path, "utf8" ) );

  if ( !Array.isArray( data ) ) {
    throw new TypeError( `${ path } должен содержать JSON-массив` );
  }

  return data.map( ( entry ) => {
    if ( !isEntry( entry ) ) {
      throw new TypeError( `Некорректная запись в ${ path }` );
    }

    return entry;
  } );
}
