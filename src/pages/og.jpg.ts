import type { APIRoute } from 'astro';
import { imagemOg } from '../og/imagem.ts';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await imagemOg()), { headers: { 'Content-Type': 'image/jpeg' } });
