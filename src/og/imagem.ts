/**
 * Imagem de compartilhamento, 1200×630. É o quadro final da abertura: mesmo modelo, mesma câmera e mesmo sol,
 * projetados em SVG. Não usa WebGL, que não existe no servidor de build.
 */
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { FOLHA, LAJE, nucleo, PAVIMENTOS, pilaresDe, tamanhoLaje, type Ponto } from '../abertura/modelo.ts';
import { tracos } from '../abertura/planta.ts';
import { ALTURA, LARGURA } from './medidas.ts';
import letras from './letras.json' with { type: 'json' };

type P3 = readonly [number, number, number];

const COR = {
  ceu: '#e9e5dc',
  folha: '#f8f5ee',
  grafite: '#17191a',
  cinza: '#565c5d',
  topo: '#bfb09c',
  sol: '#b9a288',
  lado: '#9d8973',
  sombra: '#788184',
  fundo: '#596264',
};

// Câmera
const UNIDADE = 17.8;
const [CX, CY] = [866, 303];
const [INCLINACAO, GIRO, ALVO] = [1.33, 1.02, 13];
const FOCO = ALTURA / 2 / Math.tan(Math.PI / 12);
const DIST = FOCO / UNIDADE;
const [si, ci, sg, cg] = [Math.sin(INCLINACAO), Math.cos(INCLINACAO), Math.sin(GIRO), Math.cos(GIRO)];
const fundura = ([x, y, z]: P3) => DIST - (x * si * sg + (y - ALVO) * ci + z * si * cg);
const tela = (p: P3) => {
  const [x, y, z] = p;
  const k = FOCO / fundura(p);
  return `${(CX + k * (x * cg - z * sg)).toFixed(1)} ${(CY - k * (-x * ci * sg + (y - ALVO) * si - z * ci * cg)).toFixed(1)}`;
};
const area = (pontos: readonly P3[]) => `M${pontos.map(tela).join('L')}Z`;
const face = (cor: string, pontos: readonly P3[], extra = '') => `<path fill="${cor}" ${extra} d="${area(pontos)}"/>`;
const FIO = `stroke="${COR.grafite}" stroke-opacity=".55" stroke-width=".7" stroke-linejoin="round"`;

// Sol: a cada unidade de altura, a sombra anda isto no chão.
const [SX, SZ] = [15 / 18, 31 / 18];
const LIVRE = 1 - LAJE;

const retangulo = (l: number, p: number, dx = 0, dz = 0): Ponto[] => [
  [-l / 2 + dx, -p / 2 + dz],
  [l / 2 + dx, -p / 2 + dz],
  [l / 2 + dx, p / 2 + dz],
  [-l / 2 + dx, p / 2 + dz],
];
const noNivel = (pontos: readonly Ponto[], y: number) => pontos.map(([x, z]): P3 => [x, y, z]);

/** Contorno convexo: a sombra de uma caixa é o contorno da base com o topo deslocado. */
function contorno(pontos: Ponto[]): Ponto[] {
  const p = [...pontos].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lado = (lista: Ponto[]) => {
    const s: Ponto[] = [];
    for (const c of lista) {
      while (s.length > 1) {
        const [a, b] = [s.at(-2)!, s.at(-1)!];
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break;
        s.pop();
      }
      s.push(c);
    }
    return s.slice(0, -1);
  };
  return [...lado(p), ...lado(p.reverse())];
}
const sombraDe = ([l, p]: Ponto, de: number, ate: number) =>
  contorno([...retangulo(l, p, -SX * de, -SZ * de), ...retangulo(l, p, -SX * ate, -SZ * ate)]);

/** Pilar ou parede: as duas faces viradas para a câmera, com a sombra da laje de cima. */
function coluna(i: number, x: number, z: number, l: number, p: number, dentro: boolean): string {
  const [L, P] = tamanhoLaje(i);
  const base = i;
  const topo = i + LIVRE;
  // Altura até onde o sol chega naquele ponto, antes de a laje de cima cobrir.
  const luz = (px: number, pz: number) =>
    dentro ? base : Math.max(base, topo - Math.min((L / 2 - px) / SX, (P / 2 - pz) / SZ));
  const [x0, x1, z0, z1] = [x - l / 2, x + l / 2, z - p / 2, z + p / 2];
  const lado = (a: Ponto, b: Ponto, clara: string, escura: string) =>
    face(escura, [[a[0], base, a[1]], [b[0], base, b[1]], [b[0], topo, b[1]], [a[0], topo, a[1]]]) +
    (dentro ? '' : face(clara, [[a[0], base, a[1]], [b[0], base, b[1]], [b[0], luz(...b), b[1]], [a[0], luz(...a), a[1]]]));
  return (
    lado([x0, z1], [x1, z1], COR.sol, dentro ? COR.fundo : COR.sombra) +
    lado([x1, z1], [x1, z0], COR.lado, dentro ? '#4e5759' : COR.fundo)
  );
}

function pavimento(i: number): string {
  const [l, p] = tamanhoLaje(i);
  const borda = retangulo(l, p);
  const base = i + LIVRE;
  const pecas = [
    ...pilaresDe(i).map(([x, z]) => [x, z, 0.46, 0.24, x < 2 && z < 2] as const),
    ...nucleo.map(([x, z, a, b]) => [x, z, a, b, true] as const),
  ].sort((a, b) => fundura([b[0], i, b[1]]) - fundura([a[0], i, a[1]]));
  const [, b, c, d] = borda as [Ponto, Ponto, Ponto, Ponto];
  const lateral = (cor: string, u: Ponto, v: Ponto) =>
    face(cor, [[u[0], base, u[1]], [v[0], base, v[1]], [v[0], i + 1, v[1]], [u[0], i + 1, u[1]]], FIO);
  const coberta =
    i < PAVIMENTOS - 1
      ? `<clipPath id="l${i}"><path d="${area(noNivel(borda, i + 1))}"/></clipPath>` +
        face(COR.sombra, noNivel(sombraDe(tamanhoLaje(i + 1), LIVRE, 26), i + 1), `clip-path="url(#l${i})"`)
      : '';
  return (
    pecas.map((q) => coluna(i, q[0], q[1], q[2], q[3], q[4])).join('') +
    face(COR.topo, noNivel(borda, i + 1)) +
    coberta +
    face('none', noNivel(borda, i + 1), FIO) +
    lateral(COR.sol, d, c) +
    lateral(COR.lado, c, b)
  );
}

function prancha(): string {
  const { x, z, largura, altura } = FOLHA;
  const caixa = (cx: number, cz: number, l: number, a: number) =>
    noNivel([[cx, cz], [cx + l, cz], [cx + l, cz + a], [cx, cz + a]], 0);
  const linhas = tracos.map((t) => {
    if (t.t === 'linha') return `<path d="M${tela([t.x1, 0, t.y1])}L${tela([t.x2, 0, t.y2])}"/>`;
    if (t.t === 'caixa') return `<path d="${area(caixa(t.x, t.y, t.l, t.a))}"/>`;
    return '';
  });
  return `${face(COR.folha, caixa(x, z, largura, altura))}<g fill="none" stroke="${COR.grafite}" stroke-opacity=".5" stroke-width=".7">${linhas.join('')}</g>`;
}

const frase = (l: { d: string }, x: number, y: number, corpo: number, cor: string) =>
  `<path fill="${cor}" transform="translate(${x} ${y}) scale(${corpo / 1000})" d="${l.d}"/>`;

export async function imagemOg(): Promise<Buffer> {
  const chao = [sombraDe(tamanhoLaje(0), 0, 4), sombraDe(tamanhoLaje(PAVIMENTOS - 1), 0, PAVIMENTOS)]
    .map((s) => `<path d="${area(noNivel(s, 0))}"/>`)
    .join('');
  const predio = Array.from({ length: PAVIMENTOS }, (_, i) => pavimento(i)).join('');
  const texto =
    letras.titulo.map((l, i) => frase(l, 62, 262 + i * 72, 78, COR.grafite)).join('') +
    letras.lugar.map((l) => frase(l, 64, 538, 32, COR.cinza)).join('') +
    letras.aviso.map((l) => frase(l, 64, 588, 20, COR.cinza)).join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGURA} ${ALTURA}" width="${LARGURA * 2}" height="${ALTURA * 2}">` +
    `<rect width="100%" height="100%" fill="${COR.ceu}"/>${prancha()}<g fill="#1d2a33" opacity=".36">${chao}</g>${predio}${texto}</svg>`;
  const logo = await sharp(await readFile('public/media/brand/cpr-horizontal.svg'), { density: 300 })
    .resize({ height: 84 })
    .toBuffer();
  // Desenha no dobro e reduz: linhas finas sem serrilhado.
  const fundo = await sharp(Buffer.from(svg)).resize(LARGURA, ALTURA).toBuffer();
  return sharp(fundo)
    .composite([{ input: logo, left: 62, top: 56 }])
    .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toBuffer();
}
