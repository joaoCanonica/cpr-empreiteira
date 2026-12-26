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
