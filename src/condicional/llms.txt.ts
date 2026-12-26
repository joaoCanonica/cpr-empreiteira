import type { APIRoute } from 'astro';
import { llmsTxt } from '../lib/apresentacao.ts';

export const GET: APIRoute = async ({ site }) => new Response(await llmsTxt(site!.origin));
