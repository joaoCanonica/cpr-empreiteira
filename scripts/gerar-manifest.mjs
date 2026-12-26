// Atualiza media.manifest.json a partir de public/media. Rode com: pnpm midia
// Mede o arquivo e PRESERVA o que foi preenchido à mão (origem, autorizacao, alt...).
// Arquivo novo entra bloqueado: pessoa identificável, sem autorização e sem alt.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const destino = join(raiz, 'media.manifest.json');
const TIPOS = new Set(['.jpg', '.jpeg', '.mp4']);

function medirJpeg(b) {
  for (let i = 2; i < b.length; ) {
    const marca = b[i + 1];
    if (marca >= 0xc0 && marca <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marca)) {
      return { largura: b.readUInt16BE(i + 7), altura: b.readUInt16BE(i + 5) };
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error('JPEG sem dimensões');
}

// tkhd guarda largura e altura nos últimos 8 bytes, em ponto fixo 16.16. A trilha de áudio traz zero.
function medirMp4(b) {
  for (let i = b.indexOf('tkhd'); i !== -1; i = b.indexOf('tkhd', i + 4)) {
    const fim = i - 4 + b.readUInt32BE(i - 4);
    const largura = b.readUInt32BE(fim - 8) >>> 16;
    if (largura > 0) return { largura, altura: b.readUInt32BE(fim - 4) >>> 16 };
  }
  throw new Error('MP4 sem trilha de vídeo');
}

const anterior = await readFile(destino, 'utf8').then(JSON.parse, (e) => {
  if (e.code === 'ENOENT') return [];
  throw e;
});
const conhecidos = new Map(anterior.map((m) => [m.arquivo, m]));

const itens = await readdir(join(raiz, 'public/media'), { recursive: true, withFileTypes: true });
const manifest = [];
for (const item of itens) {
  if (!item.isFile() || !TIPOS.has(extname(item.name).toLowerCase())) continue;
  const caminho = join(item.parentPath, item.name);
  const arquivo = relative(join(raiz, 'public'), caminho).split(sep).join('/');
  const bytes = await readFile(caminho);
  const medida = item.name.endsWith('.mp4') ? medirMp4(bytes) : medirJpeg(bytes);
  if (!conhecidos.has(arquivo)) console.log(`novo, bloqueado até preencher: ${arquivo}`);
  manifest.push({
    arquivo,
    origem: '',
    qualidade: 'B',
    pessoaIdentificavel: true,
    autorizacao: false,
    dependeMSantos: true,
    alt: '',
    ...conhecidos.get(arquivo),
    ...medida,
  });
  conhecidos.delete(arquivo);
}
for (const arquivo of conhecidos.keys()) console.log(`saiu de public/media: ${arquivo}`);

manifest.sort((a, b) => (a.arquivo < b.arquivo ? -1 : 1));
await writeFile(destino, JSON.stringify(manifest, null, 2) + '\n');
console.log(`${manifest.length} arquivos em media.manifest.json`);
