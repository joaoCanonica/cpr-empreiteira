/** Medidas do prédio ilustrativo, em unidades de um pé-direito. Usadas pela planta em SVG e pelo 3D. */
export const PAVIMENTOS = 26;
export const EMBASAMENTO = 4;
export const LAJE = 0.16;

export const eixosX = [-3.5, -1.25, 1.25, 3.5] as const;
export const eixosZ = [-2.7, 0, 2.7] as const;

export type Ponto = readonly [x: number, z: number];

/** Largura e profundidade da laje de cada pavimento. */
export const tamanhoLaje = (pavimento: number): Ponto => (pavimento < EMBASAMENTO ? [10.6, 8.6] : [8, 6.4]);

const porEixo = (a: Ponto, b: Ponto) => a[0] - b[0] || a[1] - b[1];

export const pilaresTorre: Ponto[] = eixosX
  .flatMap((x) => eixosZ.map((z): Ponto => [x, z]))
  .filter(([x, z]) => !(Math.abs(x) < 2 && z === 0));

/** Em ordem de eixo: é a ordem em que os ferros nascem. */
export const pilaresBase: Ponto[] = [
  ...pilaresTorre,
  ...[-4.9, -1.7, 1.7, 4.9].flatMap((x) => [-3.95, 3.95].map((z): Ponto => [x, z])),
  ...[-4.9, 4.9].map((x): Ponto => [x, 0]),
].sort(porEixo);

export const pilaresDe = (pavimento: number) => (pavimento < EMBASAMENTO ? pilaresBase : pilaresTorre);

/** Paredes do núcleo da escada: x, z, largura, profundidade. */
export const nucleo = [
  [0, -0.85, 2, 0.16],
  [0, 0.85, 2, 0.16],
  [-1, 0, 0.16, 1.86],
  [1, 0, 0.16, 1.86],
] as const;

export const FOLHA = { x: -9, z: -8, largura: 17, altura: 16 } as const;

/** Trechos da rolagem, de 0 a 1. */
export const trechos = {
  abertura: [0, 0.1],
  preMontagem: [0.13, 0.25],
  montagem: [0.25, 0.37],
  concretagem: [0.37, 0.48],
  desforma: [0.48, 0.58],
  lajes: [0.61, 0.88],
  fim: [0.91, 1.1],
} as const;
