/** Pares de cor permitidos no site. O teste falha se algum não atingir o mínimo AA do seu uso. */
export interface Par {
  frente: string;
  fundo: string;
  /** texto: 4,5 · grande: título a partir de 24 px, 3 · grafico: linha, borda e foco, 3 */
  uso: 'texto' | 'grande' | 'grafico';
  onde: string;
}

export const minimo = { texto: 4.5, grande: 3, grafico: 3 } as const;

export const pares: Par[] = [
  { frente: 'grafite', fundo: 'prancha', uso: 'texto', onde: 'Texto e títulos no fundo do site' },
  { frente: 'grafite', fundo: 'papel', uso: 'texto', onde: 'Texto em área de leitura' },
  { frente: 'cinza', fundo: 'prancha', uso: 'texto', onde: 'Notas e legendas' },
  { frente: 'cinza', fundo: 'papel', uso: 'texto', onde: 'Notas em área de leitura' },
  { frente: 'papel', fundo: 'grafite', uso: 'texto', onde: 'Botão e seções escuras' },
  { frente: 'prancha', fundo: 'grafite', uso: 'texto', onde: 'Texto de apoio em seção escura' },
  { frente: 'papel', fundo: 'uniforme', uso: 'texto', onde: 'Botão com o cursor em cima' },
  { frente: 'uniforme', fundo: 'papel', uso: 'texto', onde: 'Destaque em área de leitura' },
  { frente: 'uniforme', fundo: 'prancha', uso: 'grande', onde: 'Só título grande, linha e foco' },
];

/** Lê as cores do próprio tokens.css, para não existir uma segunda lista. */
export function lerCores(css: string): Record<string, string> {
  return Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1]!, m[2]!]));
}

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function razao(a: string, b: string): number {
  const [clara, escura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (clara + 0.05) / (escura + 0.05);
}
