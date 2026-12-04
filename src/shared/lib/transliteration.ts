import { slugify } from 'transliteration';

export function slugifyString ( input: string ): string {
  return slugify( input );
}

