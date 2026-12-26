/**
 * A planta que abre o site. Uma lista de traços só, com duas saídas: SVG no servidor (primeira pintura,
 * sem JS) e canvas no 3D. Por serem o mesmo desenho, a troca de um pelo outro não aparece.
 */
import { eixosX, eixosZ, FOLHA, pilaresBase } from './modelo.ts';

type Cor = 'grafite' | 'papel';
type Traco =
  | { t: 'linha'; x1: number; y1: number; x2: number; y2: number; e: number; o?: number; d?: number[] }
  | { t: 'caixa'; x: number; y: number; l: number; a: number; e: number; d?: number[]; f?: Cor }
  | { t: 'cheio'; x: number; y: number; l: number; a: number }
  | { t: 'circulo'; x: number; y: number; r: number; e: number; o: number }
  | { t: 'texto'; x: number; y: number; s: string; c: number; o: number; i?: true };

const FINO = 0.018;
const EIXO = 0.6;

function desenhar(): Traco[] {
  const g: Traco[] = [];
  const linha = (x1: number, y1: number, x2: number, y2: number, e = FINO) => g.push({ t: 'linha', x1, y1, x2, y2, e });
  const centrada = (l: number, a: number, e: number, d?: number[]) =>
    g.push({ t: 'caixa', x: -l / 2, y: -a / 2, l, a, e, ...(d && { d }) });

  // eixos
  const d = [0.22, 0.07, 0.04, 0.07];
  eixosX.forEach((x, i) => {
    g.push({ t: 'linha', x1: x, y1: -6.35, x2: x, y2: 5.4, e: FINO, o: EIXO, d });
    g.push({ t: 'circulo', x, y: -6.75, r: 0.4, e: FINO, o: EIXO });
    g.push({ t: 'texto', x, y: -6.75, s: 'ABCD'[i]!, c: 0.46, o: 0.8 });
  });
  eixosZ.forEach((z, i) => {
    g.push({ t: 'linha', x1: -7.35, y1: z, x2: 6.4, y2: z, e: FINO, o: EIXO, d });
    g.push({ t: 'circulo', x: -7.75, y: z, r: 0.4, e: FINO, o: EIXO });
    g.push({ t: 'texto', x: -7.75, y: z, s: String(i + 1), c: 0.46, o: 0.8 });
  });

  // lajes do embasamento e da torre, projeção e vigas
  centrada(10.6, 8.6, 0.05);
  centrada(8, 6.4, 0.04);
  centrada(10.9, 8.9, 0.015, [0.14, 0.1]);
  for (const z of eixosZ) for (const k of [-0.1, 0.1]) linha(-4, z + k, 4, z + k, 0.015);
  for (const x of eixosX) for (const k of [-0.1, 0.1]) linha(x + k, -3.2, x + k, 3.2, 0.015);
  for (const [x, z] of pilaresBase) g.push({ t: 'cheio', x: x - 0.25, y: z - 0.14, l: 0.5, a: 0.28 });

  // núcleo: elevador e escada
  g.push({ t: 'caixa', x: -1, y: -0.85, l: 2, a: 1.7, e: 0.14, f: 'papel' });
  linha(0, -0.85, 0, 0.85, 0.08);
  for (let i = 0; i < 7; i++) linha(0.12 + i * 0.12, -0.75, 0.12 + i * 0.12, 0.75, 0.015);
  linha(-0.95, -0.8, -0.05, 0.8, 0.015);
  linha(-0.05, -0.8, -0.95, 0.8, 0.015);

  // cota geral
  linha(-5.3, 5.9, 5.3, 5.9);
  for (const x of [-5.3, ...eixosX, 5.3]) linha(x - 0.12, 6.02, x + 0.12, 5.78, 0.03);

  // margem e carimbo da prancha
  g.push({ t: 'caixa', x: -8.7, y: -7.7, l: 16.4, a: 15.4, e: 0.03 });
  g.push({ t: 'caixa', x: 3.1, y: 6.6, l: 4.6, a: 1.1, e: 0.03 });
  g.push({ t: 'texto', x: 3.35, y: 6.96, s: 'Planta de fôrma', c: 0.36, o: 1, i: true });
  g.push({ t: 'texto', x: 3.35, y: 7.39, s: 'Desenho ilustrativo', c: 0.27, o: 0.85, i: true });
  return g;
}

export const tracos = desenhar();
const n = (v: number) => String(Math.round(v * 1000) / 1000);

export function plantaSvg(): string {
  const dash = (d?: number[]) => (d ? ` stroke-dasharray="${d.map(n).join(' ')}"` : '');
  const opaco = (o?: number) => (o === undefined || o === 1 ? '' : ` opacity="${o}"`);
  const corpo = tracos.map((s) => {
    switch (s.t) {
      case 'linha':
        return `<path d="M${n(s.x1)} ${n(s.y1)}L${n(s.x2)} ${n(s.y2)}" stroke-width="${s.e}"${opaco(s.o)}${dash(s.d)}/>`;
      case 'caixa':
        return `<rect x="${n(s.x)}" y="${n(s.y)}" width="${n(s.l)}" height="${n(s.a)}" stroke-width="${s.e}"${dash(s.d)}${s.f ? ` fill="var(--${s.f})"` : ''}/>`;
      case 'cheio':
        return `<rect x="${n(s.x)}" y="${n(s.y)}" width="${n(s.l)}" height="${n(s.a)}" fill="currentColor" stroke="none"/>`;
      case 'circulo':
        return `<circle cx="${n(s.x)}" cy="${n(s.y)}" r="${s.r}" stroke-width="${s.e}"${opaco(s.o)}/>`;
      case 'texto':
        // deslocamento de linha de base igual ao do canvas: 0,35 do corpo
        return `<text x="${n(s.x)}" y="${n(s.y + s.c * 0.35)}" font-size="${s.c}"${opaco(s.o)}${s.i ? '' : ' text-anchor="middle"'}>${s.s}</text>`;
    }
  });
  const { x, z, largura, altura } = FOLHA;
  return `<svg viewBox="${x} ${z} ${largura} ${altura}" fill="none" stroke="currentColor"><rect x="${x}" y="${z}" width="${largura}" height="${altura}" fill="var(--papel)" stroke="none"/>${corpo.join('')}</svg>`;
}

/** Mesmo desenho no canvas que vira a textura da folha. */
export function plantaCanvas(pxPorUnidade: number, cores: Record<Cor, string>): HTMLCanvasElement {
  const tela = document.createElement('canvas');
  tela.width = FOLHA.largura * pxPorUnidade;
  tela.height = FOLHA.altura * pxPorUnidade;
  const g = tela.getContext('2d')!;
  g.scale(pxPorUnidade, pxPorUnidade);
  g.translate(-FOLHA.x, -FOLHA.z);
  g.fillStyle = cores.papel;
  g.fillRect(FOLHA.x, FOLHA.z, FOLHA.largura, FOLHA.altura);
  g.strokeStyle = cores.grafite;
  for (const s of tracos) {
    g.globalAlpha = ('o' in s && s.o) || 1;
    g.fillStyle = cores.grafite;
    g.setLineDash(('d' in s && s.d) || []);
    if ('e' in s) g.lineWidth = s.e;
    g.beginPath();
    switch (s.t) {
      case 'linha':
        g.moveTo(s.x1, s.y1);
        g.lineTo(s.x2, s.y2);
        g.stroke();
        break;
      case 'caixa':
        g.rect(s.x, s.y, s.l, s.a);
        if (s.f) {
          g.fillStyle = cores[s.f];
          g.fill();
        }
        g.stroke();
        break;
      case 'cheio':
        g.fillRect(s.x, s.y, s.l, s.a);
        break;
      case 'circulo':
        g.arc(s.x, s.y, s.r, 0, 7);
        g.stroke();
        break;
      case 'texto':
        // corpo inteiro com escala: navegador arredonda fonte menor que 1px
        g.save();
        g.translate(s.x, s.y + s.c * 0.35);
        g.scale(s.c / 100, s.c / 100);
        g.font = '640 100px Saira, "Saira reserva", sans-serif';
        if ('fontStretch' in g) g.fontStretch = 'semi-condensed';
        g.textAlign = s.i ? 'left' : 'center';
        g.fillText(s.s, 0, 0);
        g.restore();
        break;
    }
  }
  return tela;
}
