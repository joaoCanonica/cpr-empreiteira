import { getCollection } from 'astro:content';
import { publico } from '../config/campo.ts';
import { empresa } from '../config/empresa.ts';

/** Obras que podem aparecer no site. Sem autorização da M. Santos, nenhuma. */
export async function obrasPublicaveis() {
  return publico(empresa.autorizacaoMSantos) ? getCollection('obras') : [];
}
