/** Corte esquemático do prédio: um traço por laje. Cheio é o concretado; tracejado, o que falta. */
export const ANDAR = 20;
const L = 190;
const PILARES = [8, 66, 124, 182];
/** Quantos andares desenhar acima do executado quando o total não está confirmado. */
const SEM_TOTAL = 6;

export interface Corte {
  svg: string;
  largura: number;
  altura: number;
}

export function corte(executados: number, total: number | null): Corte {
  const n = total ?? executados + SEM_TOTAL;
  const topo = total ? 6 : 26;
  const altura = topo + n * ANDAR + 14;
  const terra = altura - 12;
  const y = (i: number) => terra - i * ANDAR;

  let cheio = '';
  let futuro = '';
  for (let i = 1; i <= n; i++) {
    if (i <= executados) {
      cheio += `<rect x="0" y="${y(i)}" width="${L}" height="5"/>`;
      for (const x of PILARES) cheio += `<rect x="${x - 3}" y="${y(i) + 5}" width="6" height="${ANDAR - 5}"/>`;
    } else {
      futuro += `M0 ${y(i) + 0.5}H${L}`;
    }
  }
  if (n > executados) for (const x of [0.5, L - 0.5]) futuro += `M${x} ${y(executados)}V${y(n)}`;
  // Linha de ruptura do desenho técnico: o prédio continua, sem dizer até onde.
  const ruptura = total
    ? ''
    : `<path class="fino" d="M-8 ${y(n) - 10}H80l6 -9 12 18 6 -9H${L + 8}"/>`;

  return {
    largura: L + 20,
    altura,
    svg:
      `<svg viewBox="-10 0 ${L + 20} ${altura}" fill="none" stroke="currentColor" aria-hidden="true">` +
      `<path class="futuro" d="${futuro}"/><g fill="currentColor" stroke="none">${cheio}</g>${ruptura}` +
      `<path class="terra" d="M-10 ${terra}H${L + 10}"/></svg>`,
  };
}
