import { readFile, readdir, rm } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { motivoBloqueio, type Midia } from '../src/lib/midia.ts';
import { proibidas } from '../src/lib/proibidas.ts';
import { bloqueantes, pendencias } from '../src/lib/pendencias.ts';

/**
 * 1. Produção não sai com bloqueante. Prévia sai e lista as pendências.
 * 2. public/ é copiado inteiro para dist/: aqui sai tudo que o manifest não libera, para que
 *    foto sem autorização não fique acessível nem pela URL direta.
 * 3. Nenhum build sai com palavra da lista proibida.
 */
export function verdade(): AstroIntegration {
  let raiz: URL;
  return {
    name: 'cpr:verdade',
    hooks: {
      'astro:config:setup': ({ config, command, logger, updateConfig }) => {
        raiz = config.root;
        updateConfig({
          vite: {
            define: { __SERVIDOR_LOCAL__: JSON.stringify(command === 'dev') },
            plugins: [
              {
                name: 'cpr:bloqueantes',
                configResolved({ mode }) {
                  if (command !== 'build') return;
                  if (mode === 'production' && bloqueantes().length > 0) {
                    const lista = bloqueantes().map((p) => `  - ${p.campo}: ${p.pedir}`);
                    throw new Error(
                      ['Produção bloqueada. Falta confirmar em src/config/empresa.ts:', ...lista].join('\n'),
                    );
                  }
                },
              },
            ],
          },
        });
        if (command === 'build') {
          for (const p of pendencias()) logger.warn(`${p.status}: ${p.campo} (${p.pedir})`);
        }
      },
      'astro:build:done': async ({ dir, logger }) => {
        const manifest: Midia[] = JSON.parse(await readFile(new URL('media.manifest.json', raiz), 'utf8'));
        const porArquivo = new Map(manifest.map((m) => [m.arquivo, m]));
        const dist = fileURLToPath(dir);
        const itens = await readdir(join(dist, 'media'), { recursive: true, withFileTypes: true });
        for (const item of itens) {
          if (!item.isFile()) continue;
          const caminho = join(item.parentPath, item.name);
          const arquivo = relative(dist, caminho).split(sep).join('/');
          if (arquivo.startsWith('media/brand/')) continue;
          const midia = porArquivo.get(arquivo);
          const motivo = midia ? motivoBloqueio(midia) : 'fora do media.manifest.json';
          if (motivo) {
            await rm(caminho);
            logger.info(`fora do site: ${arquivo} (${motivo})`);
          }
        }

        const erros: string[] = [];
        for (const nome of await readdir(dist, { recursive: true })) {
          if (!/\.(html|txt|md|xml|json)$/.test(nome)) continue;
          for (const { trecho, motivo } of proibidas(await readFile(join(dist, nome), 'utf8'))) {
            erros.push(`  - ${nome}: "${trecho}" (${motivo})`);
          }
        }
        if (erros.length > 0) throw new Error(['Texto proibido no site:', ...erros].join('\n'));
      },
    },
  };
}
