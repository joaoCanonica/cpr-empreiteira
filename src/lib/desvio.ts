/** Regras do módulo "O erro que sobe". Escala ampliada de propósito: não é cálculo. */
export const MAXIMO = 30;
/** Valor da versão parada (sem JS ou com movimento reduzido) e da demonstração. */
export const EXEMPLO = 18;
/** Unidades do desenho por milímetro. */
export const ESCALA = 2;
const ALTO = 13;

export function recado(mm: number): string {
  if (mm === 0) return 'No prumo. Pode seguir.';
  if (mm < ALTO) return 'Parece pouco. O andar de cima já herda.';
  return 'Agora todos os passos seguintes precisam corrigir este.';
}

export const falado = (mm: number) =>
  mm === 0 ? 'no prumo' : `${mm} ${mm === 1 ? 'milímetro' : 'milímetros'} fora do eixo`;
