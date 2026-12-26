import { defineConfig } from 'astro/config';
import { verdade } from './integracoes/verdade.ts';
import { publico } from './src/config/campo.ts';
import { empresa } from './src/config/empresa.ts';

const site = publico(empresa.dominio);

export default defineConfig({
  output: 'static',
  ...(site && { site }),
  integrations: [verdade()],
  devToolbar: { enabled: false },
});
