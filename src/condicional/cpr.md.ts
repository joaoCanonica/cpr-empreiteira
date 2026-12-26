import type { APIRoute } from 'astro';
import { cprMd } from '../lib/apresentacao.ts';

export const GET: APIRoute = async ({ site }) => new Response(await cprMd(site!.origin));
