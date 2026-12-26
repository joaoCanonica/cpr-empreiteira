import type { APIRoute } from 'astro';

// Tudo liberado, robôs de IA inclusive. A prévia sai com noindex na página, que só funciona se o robô puder ler.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site.origin}/sitemap.xml\n` : ''}`);
