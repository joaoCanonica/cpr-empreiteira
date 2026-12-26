import type { APIRoute } from 'astro';
import { iso, obrasPublicaveis } from '../lib/obras.ts';
import { menu } from '../lib/paginas.ts';

export const GET: APIRoute = async ({ site }) => {
  // lastmod só onde existe data de verdade: /obras.
  const obras = (await obrasPublicaveis()).map((o) => iso(o.data.marcos.at(-1)!.data)).sort().at(-1);
  const paginas = ['/', ...(await menu()).map((p) => p.href), '/contato/', '/privacidade/'];
  const urls = paginas.map(
    (p) => `<url><loc>${site!.origin}${p}</loc>${p === '/obras/' ? `<lastmod>${obras}</lastmod>` : ''}</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
};
