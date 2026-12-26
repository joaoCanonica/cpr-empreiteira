/** O prédio da Ficha da Obra: a planta no chão e um piso por pavimento digitado. SVG puro, em isométrica. */
const X = 10;
const Y = 7;
const S = 15;
const CX = 182;
const CY = 384;
const ALTURA = 352;
export const QUADRO = '0 0 440 560';

const p = (x: number, y: number, z = 0) =>
  `${((x - y) * 0.866 * S + CX).toFixed(1)} ${((x + y) * 0.5 * S + CY - z).toFixed(1)}`;
const poligono = (...v: string[]) => `M${v.join('L')}Z`;
const pilaresFrente = [
  ...[0, X / 3, (2 * X) / 3, X].map((x) => [x, Y] as const),
  ...[0, Y / 2].map((y) => [X, y] as const),
];

export function planta(): string {
  const eixos = [0, X / 3, (2 * X) / 3, X].map((x) => `M${p(x, -1.7)}L${p(x, Y + 1.7)}`);
  const transversais = [0, Y / 2, Y].map((y) => `M${p(-1.7, y)}L${p(X + 1.7, y)}`);
  const pilares = [0, X / 3, (2 * X) / 3, X].flatMap((x) =>
    [0, Y / 2, Y].map((y) => poligono(p(x - 0.25, y - 0.18), p(x + 0.25, y - 0.18), p(x + 0.25, y + 0.18), p(x - 0.25, y + 0.18))),
  );
  return (
    `<path class="folha" d="${poligono(p(-2.5, -2.5), p(X + 2.5, -2.5), p(X + 2.5, Y + 2.5), p(-2.5, Y + 2.5))}"/>` +
    `<path class="eixo" d="${[...eixos, ...transversais].join('')}"/>` +
    `<path class="traco" d="${poligono(p(0, 0), p(X, 0), p(X, Y), p(0, Y))}"/><path class="cheio" d="${pilares.join('')}"/>`
  );
}

export function pisos(n: number): string {
  if (n < 1) return '';
  const h = Math.min(26, ALTURA / n);
  const t = Math.min(5, h * 0.34);
  let s = '';
  for (let i = 1; i <= n; i++) {
    const z = i * h;
    const base = z - h;
    const b = z - t;
    s +=
      `<path class="vao" d="${poligono(p(0, Y, b), p(X, Y, b), p(X, 0, b), p(X, 0, base), p(X, Y, base), p(0, Y, base))}"/>` +
      `<path class="pilar" stroke-width="${Math.min(3, h / 5).toFixed(1)}" d="${pilaresFrente.map(([x, y]) => `M${p(x, y, base)}L${p(x, y, b)}`).join('')}"/>` +
      `<path class="cheio" d="${poligono(p(0, Y, z), p(X, Y, z), p(X, 0, z), p(X, 0, b), p(X, Y, b), p(0, Y, b))}"/>` +
      `<path class="laje" d="${poligono(p(0, 0, z), p(X, 0, z), p(X, Y, z), p(0, Y, z))}"/>`;
  }
  // Cota: do chão à última laje.
  const cx = CX + X * 0.866 * S + 26;
  const chao = CY + X * 0.5 * S;
  const topo = chao - n * h;
  const tique = (y: number) => `M${cx - 5} ${y + 5}l10 -10`;
  return (
    s +
    `<path class="traco" d="M${cx} ${chao}V${topo}M${cx - 14} ${topo}H${cx + 6}M${cx - 14} ${chao}H${cx + 6}${tique(topo)}${tique(chao)}"/>` +
    `<text x="${cx + 14}" y="${((topo + chao) / 2 + 14).toFixed(1)}">${n}</text>`
  );
}
