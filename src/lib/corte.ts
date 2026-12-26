/** Corte esquemático do prédio: um traço por laje. Cheio é o concretado; tracejado, o que falta. */
/** Quantos andares desenhar acima do executado quando o total não está confirmado. */
const SEM_TOTAL = 6;
const BEIRA = 10;

export interface Corte {
  svg: string;
  largura: number;
  altura: number;
  /** Faixa de cada laje concretada, em % do desenho, para pôr os botões por cima. */
  faixas: { n: number; topo: number; altura: number }[];
  /** Topo da última laje prevista, em %. */
  topo: number;
}

export function corte(executados: number, total: number | null, { largura: L = 190, andar = 20 } = {}): Corte {
  const n = total ?? executados + SEM_TOTAL;
  const topo = total ? 6 : 26;
  const altura = topo + n * andar + 14;
  const terra = altura - 12;
  const y = (i: number) => terra - i * andar;
  const pilares = [0.042, 0.347, 0.653, 0.958].map((x) => Math.round(x * L));
  const laje = Math.round(andar / 4);

  let cheio = '';
  let futuro = '';
  for (let i = 1; i <= n; i++) {
    if (i <= executados) {
      const p = pilares.map((x) => `M${x - 3} ${y(i) + laje}h6v${andar - laje}h-6z`).join('');
      cheio += `<path data-andar="${i}" d="M0 ${y(i)}H${L}v${laje}H0z${p}"/>`;
    } else {
      futuro += `M0 ${y(i) + 0.5}H${L}`;
    }
  }
  if (n > executados) for (const x of [0.5, L - 0.5]) futuro += `M${x} ${y(executados)}V${y(n)}`;
  // Linha de ruptura do desenho técnico: o prédio continua, sem dizer até onde.
  const m = Math.round(L * 0.42);
  const ruptura = total ? '' : `<path class="fino" d="M-8 ${y(n) - 10}H${m}l6 -9 12 18 6 -9H${L + 8}"/>`;
  const pct = (v: number) => (v / altura) * 100;

  return {
    largura: L + 2 * BEIRA,
    altura,
    topo: pct(y(n)),
    faixas: Array.from({ length: executados }, (_, i) => ({ n: i + 1, topo: pct(y(i + 1)), altura: pct(andar) })),
    svg:
      `<svg viewBox="${-BEIRA} 0 ${L + 2 * BEIRA} ${altura}" fill="none" stroke="currentColor" aria-hidden="true">` +
      `<path class="futuro" d="${futuro}"/><g fill="currentColor" stroke="none">${cheio}</g>${ruptura}` +
      `<path class="terra" d="M${-BEIRA} ${terra}H${L + BEIRA}"/></svg>`,
  };
}
