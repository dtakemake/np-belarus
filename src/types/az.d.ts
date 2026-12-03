declare module "az" {
  interface Parse {
    normalize ( keepPOS?: boolean ): Parse | false;
    toString (): string;
  }

  interface Morph {
    ( word: string, config?: Record<string, unknown> ): Parse[];
    init ( callback: ( error: Error | null, morph?: Morph ) => void ): void;
  }

  const Az: { Morph: Morph };
  export default Az;
}
