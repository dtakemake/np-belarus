import Az from "az";

let morphPromise: Promise<typeof Az.Morph> | null = null;

function getMorph (): Promise<typeof Az.Morph> {
  if ( morphPromise === null ) {
    morphPromise = new Promise( ( resolve, reject ) => {
      Az.Morph.init( ( error ) => {
        if ( error ) {
          reject( error );
          return;
        }

        resolve( Az.Morph );
      } );
    } );
  }

  return morphPromise;
}

export async function lemmatize ( input: string ): Promise<string[]> {
  if ( !input || typeof input !== "string" ) return [];

  const morph = await getMorph();
  const words = input.toLowerCase().split( /[\s-]+/ ).filter( Boolean );
  const lemmas: string[] = [];

  for ( const word of words ) {
    const normalized = morph( word )[ 0 ]?.normalize();
    lemmas.push( normalized ? normalized.toString() : word );
  }

  return [ ...new Set( lemmas ) ];
}
