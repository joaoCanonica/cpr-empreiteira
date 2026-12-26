/**
 * Enquadramento da abertura. Escalas em px por unidade, limitadas pela altura e pela largura do palco,
 * para nada sair da tela em nenhuma proporção. O primeiro quadro vira CSS (a planta em SVG) e câmera.
 */
export const CONSULTA_RETRATO = '(max-aspect-ratio: 11/10)';
const FOV = 30;
const MEIA = Math.tan(((FOV / 2) * Math.PI) / 180);

interface Quadro {
  /** Fração da altura e da largura do palco que uma unidade pode ocupar. */
  h: number;
  w: number;
  /** Onde o centro do prédio cai na tela, de 0 a 1. */
  cx: number;
  cy: number;
}

const paisagem = {
  planta: { h: 0.0505, w: 0.036, cx: 0.7, cy: 0.525 },
  pavimento: { h: 0.062, w: 0.035, cx: 0.7, cy: 0.5 },
  torre: { h: 0.0268, w: 0.024, cx: 0.7, cy: 0.52 },
} satisfies Record<string, Quadro>;

const retrato = {
  planta: { h: 0.0245, w: 0.056, cx: 0.528, cy: 0.33 },
  pavimento: { h: 0.034, w: 0.062, cx: 0.5, cy: 0.35 },
  torre: { h: 0.0165, w: 0.045, cx: 0.55, cy: 0.35 },
} satisfies Record<string, Quadro>;

export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const trecho = (x: number, a: number, b: number) => cl((x - a) / (b - a));
export const suave = (x: number) => x * x * (3 - 2 * x);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Posição da planta em CSS, em unidades do contêiner (cqw e cqh). */
export function plantaCss(folha: { x: number; z: number; largura: number }): { paisagem: string; retrato: string } {
  const css = ({ h, w, cx, cy }: Quadro) =>
    `--u:min(${(h * 100).toFixed(3)}cqh,${(w * 100).toFixed(3)}cqw);` +
    `width:calc(${folha.largura}*var(--u));` +
    `left:calc(${cx * 100}cqw + ${folha.x}*var(--u));top:calc(${cy * 100}cqh + ${folha.z}*var(--u))`;
  return { paisagem: css(paisagem.planta), retrato: css(retrato.planta) };
}

export interface Tomada {
  fov: number;
  distancia: number;
  /** Ângulo com a vertical: 0 é a planta vista de cima. */
  inclinacao: number;
  giro: number;
  /** Altura do ponto para onde a câmera olha. */
  alvo: number;
  cx: number;
  cy: number;
}

export function tomada(p: number, largura: number, altura: number, emRetrato: boolean): Tomada {
  const q = emRetrato ? retrato : paisagem;
  const a = suave(trecho(p, 0.05, 0.2));
  const c = suave(trecho(p, 0.58, 0.92));
  const distancia = ({ h, w }: Quadro) => altura / (2 * MEIA * Math.min(h * altura, w * largura));
  const passa = (f: (x: Quadro) => number) => mix(mix(f(q.planta), f(q.pavimento), a), f(q.torre), c);
  return {
    fov: FOV,
    distancia: passa(distancia),
    inclinacao: mix(mix(0, 1.08, a), 1.33, c),
    giro: mix(mix(0, 0.62, a), 0.8, c) + trecho(p, 0.2, 0.58) * 0.22,
    alvo: mix(mix(0, 0.4, a), 13, c),
    cx: passa((x) => x.cx),
    cy: passa((x) => x.cy),
  };
}
