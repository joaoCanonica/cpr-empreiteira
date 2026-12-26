import { defineConfig } from 'astro/config';
import { verdade } from './integracoes/verdade.ts';
import { publico } from './src/config/campo.ts';
import { empresa } from './src/config/empresa.ts';

const site = publico(empresa.dominio);

export default defineConfig({
  output: 'static',
  ...(site && { site }),
  integrations: [
    verdade(),
    {
      name: 'cpr:estilo',
      hooks: {
        'astro:config:setup': ({ injectRoute }) =>
          injectRoute({ pattern: '/_estilo', entrypoint: './src/estilo/Estilo.astro' }),
      },
    },
    {
      // Sitemap e llms.txt só fazem sentido com endereço absoluto.
      name: 'cpr:indices',
      hooks: {
        'astro:config:setup': ({ injectRoute }) => {
          if (!site) return;
          injectRoute({ pattern: '/sitemap.xml', entrypoint: './src/condicional/sitemap.xml.ts' });
          injectRoute({ pattern: '/llms.txt', entrypoint: './src/condicional/llms.txt.ts' });
          injectRoute({ pattern: '/cpr.md', entrypoint: './src/condicional/cpr.md.ts' });
        },
      },
    },
    {
      name: 'cpr:trabalhe',
      hooks: {
        'astro:config:setup': ({ injectRoute }) => {
          if (publico(empresa.recebeCurriculos))
            injectRoute({ pattern: '/trabalhe', entrypoint: './src/condicional/Trabalhe.astro' });
        },
      },
    },
  ],
  devToolbar: { enabled: false },
});
