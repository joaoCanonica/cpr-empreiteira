import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { verificar } from '../scripts/verdade.mjs';

const MANIFEST = [
  ['equipe/costas.jpg', { pessoaIdentificavel: false }],
  ['equipe/rosto.jpg', { pessoaIdentificavel: true }],
  ['referencia/post.jpg', { qualidade: 'C' }],
].map(([arquivo, m]) => ({
  arquivo: `media/${arquivo as string}`,
  qualidade: 'A',
  autorizacao: false,
  dependeMSantos: false,
  alt: 'x',
  ...(m as object),
}));
const LIMPO = { 'dist/index.html': '<body><p>Estrutura de concreto armado</p>' };

/** Monta um projeto mínimo com os arquivos dados e devolve o que o script acha. */
async function achar(arquivos: Record<string, string>): Promise<string[]> {
  const raiz = await mkdtemp(join(tmpdir(), 'verdade-'));
  try {
    for (const [nome, texto] of Object.entries({ ...LIMPO, 'media.manifest.json': JSON.stringify(MANIFEST), ...arquivos })) {
      await mkdir(dirname(join(raiz, nome)), { recursive: true });
      await writeFile(join(raiz, nome), texto);
    }
    return await verificar({ raiz, dist: join(raiz, 'dist') });
  } finally {
    await rm(raiz, { recursive: true });
  }
}

const casos: [string, Record<string, string>, RegExp | null][] = [
  ['site limpo', { 'dist/fotos/equipe/costas-480.webp': '' }, null],
  ['termo proibido no texto para IA', { 'dist/cpr.md': 'há 25 anos' }, /cpr\.md.*25 anos/],
  ['foto com pessoa sem autorização', { 'dist/media/equipe/rosto.jpg': '' }, /pessoa identificável/],
  ['a mesma foto em WebP', { 'dist/fotos/equipe/rosto-480.webp': '' }, /pessoa identificável/],
  ['foto fora do manifest', { 'dist/media/equipe/nova.jpg': '' }, /fora do media\.manifest/],
  ['imagem de referencia/ no site', { 'dist/media/referencia/post.jpg': '' }, /referência/],
  ['imagem de referencia/ no código', { 'src/a.astro': '<img src="/media/referencia/post.jpg">' }, /usa imagem de referencia/],
  ['página aponta para foto retirada', { 'dist/a.html': '<body><img src="/media/equipe/rosto.jpg">' }, /não está no site/],
  [
    '3D sem aviso, carregado por outro script',
    {
      'dist/_astro/cena.js': 'WebGLRenderer',
      'dist/_astro/inicio.js': 'import("./cena.js")',
      'dist/a.html': '<body><script src="/_astro/inicio.js"></script>',
    },
    /a\.html: tem 3D sem/,
  ],
  ['wa.me fora do lugar', { 'src/a.astro': 'https://wa.me/55' }, /fora de src\/lib\/contato\.ts/],
  ['mailto no lugar certo', { 'src/lib/contato.ts': 'mailto:x' }, null],
];
for (const [nome, arquivos, esperado] of casos) {
  test(`verdade: ${nome}`, async () => {
    const erros = await achar(arquivos);
    if (esperado) assert.match(erros.join('\n'), esperado);
    else assert.deepEqual(erros, []);
  });
}
