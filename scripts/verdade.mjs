/**
 * Confere o site pronto contra as regras de CLAUDE.md. Roda sozinho no fim de todo build
 * (integracoes/verdade.ts) e derruba o build se achar algo. À mão: node scripts/verdade.mjs [dist]
 */
import { readdir, readFile } from 'node:fs/promises';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { motivoBloqueio } from '../src/lib/midia.ts';
import { proibidas } from '../src/lib/proibidas.ts';

const AVISO_3D = 'Modelo 3D ilustrativo';
const CONTATO = 'src/lib/contato.ts';

/** @param {string} pasta @returns {Promise<string[]>} */
async function arquivos(pasta) {
  const itens = await readdir(pasta, { recursive: true, withFileTypes: true }).catch(() => []);
  return itens.filter((i) => i.isFile()).map((i) => join(i.parentPath, i.name));
}

/**
 * @param {{ raiz: string, dist: string }} onde
 * @returns {Promise<string[]>} uma linha por problema
 */
export async function verificar({ raiz, dist }) {
  /** @type {string[]} */
  const erros = [];
  /** @param {string} base @param {string} caminho */
  const curto = (base, caminho) => caminho.slice(base.length).replace(/^[/\\]/, '').split(sep).join('/');
  const ler = (/** @type {string} */ f) => readFile(f, 'utf8');

  /** @type {import('../src/lib/midia.ts').Midia[]} */
  const manifest = JSON.parse(await ler(join(raiz, 'media.manifest.json')));
  const porArquivo = new Map(manifest.map((m) => [m.arquivo, m]));
  const saida = await arquivos(dist);
  if (saida.length === 0) return [`Nada em ${dist}. Rode o build antes.`];
  const publicados = new Set(saida.map((f) => curto(dist, f)));

  // 1. Texto proibido, em tudo que alguém ou uma IA lê.
  const textos = new Map();
  for (const f of saida.filter((x) => /\.(html|txt|md|xml|json|js)$/.test(x))) textos.set(curto(dist, f), await ler(f));
  for (const [nome, texto] of textos) {
    if (nome.endsWith('.js')) continue;
    for (const { trecho, motivo } of proibidas(texto)) erros.push(`${nome}: "${trecho}" (${motivo})`);
  }

  // 2. Foto e vídeo: só o que o manifest libera, no arquivo original e nas versões em WebP.
  for (const nome of publicados) {
    if (nome.startsWith('media/brand/')) continue;
    const original = nome.startsWith('media/')
      ? nome
      : nome.startsWith('fotos/')
        ? nome.replace(/^fotos\//, 'media/').replace(/-\d+\.webp$/, '.jpg')
        : null;
    if (!original) continue;
    const midia = porArquivo.get(original);
    const motivo = original.includes('/referencia/')
      ? 'imagem de referência'
      : midia
        ? motivoBloqueio(midia)
        : 'fora do media.manifest.json';
    if (motivo) erros.push(`${nome}: ${motivo}`);
  }
  for (const [nome, texto] of textos) {
    if (!nome.endsWith('.html')) continue;
    for (const [, alvo] of texto.matchAll(/["'\s,]\/((?:media|fotos)\/[^"'\s,)]+)/g)) {
      if (!publicados.has(alvo)) erros.push(`${nome}: aponta para ${alvo}, que não está no site`);
    }
  }

  // 3. Página que carrega o 3D, direto ou por outro script, tem o aviso à vista.
  const com3d = new Set([...textos].filter(([n, t]) => n.endsWith('.js') && t.includes('WebGLRenderer')).map(([n]) => n));
  for (let antes = -1; antes !== com3d.size; ) {
    antes = com3d.size;
    for (const [n, t] of textos) {
      if (n.endsWith('.js') && [...com3d].some((x) => t.includes(basename(x)))) com3d.add(n);
    }
  }
  for (const [nome, texto] of textos) {
    if (!nome.endsWith('.html')) continue;
    const corpo = texto.slice(texto.indexOf('<body'));
    if ([...com3d].some((x) => texto.includes(basename(x))) && !corpo.includes(AVISO_3D))
      erros.push(`${nome}: tem 3D sem "${AVISO_3D}"`);
    if (texto.includes('property="og:image"') && !/property="og:image:alt"[^>]*Modelo 3D ilustrativo/.test(texto))
      erros.push(`${nome}: imagem de compartilhamento sem "${AVISO_3D}"`);
  }

  // 4. Contato e fotos de referência, no código.
  for (const pasta of ['src', 'api']) {
    for (const f of await arquivos(join(raiz, pasta))) {
      if (!/\.(astro|ts|mjs|js|yaml|md|css)$/.test(f)) continue;
      const nome = curto(raiz, f);
      const texto = await ler(f);
      if (nome !== CONTATO && /mailto:|wa\.me/.test(texto)) erros.push(`${nome}: mailto ou wa.me fora de ${CONTATO}`);
      if (/referencia\/[\w-]+\.(jpg|png|webp)/.test(texto)) erros.push(`${nome}: usa imagem de referencia/`);
    }
  }
  return erros;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const raiz = dirname(dirname(fileURLToPath(import.meta.url)));
  const erros = await verificar({ raiz, dist: resolve(process.argv[2] ?? join(raiz, 'dist')) });
  if (erros.length > 0) {
    console.error(['Fora das regras de CLAUDE.md:', ...erros.map((e) => `  - ${e}`)].join('\n'));
    process.exit(1);
  }
  console.log('Verdade: nada fora das regras.');
}
