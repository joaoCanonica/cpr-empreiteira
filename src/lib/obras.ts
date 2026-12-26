import { getCollection, type CollectionEntry } from 'astro:content';
import { publico } from '../config/campo.ts';
import { empresa } from '../config/empresa.ts';

export { lajes } from './lajes.ts';

/** Obras que podem aparecer no site, a mais alta primeiro. Sem autorização da M. Santos, nenhuma. */
export async function obrasPublicaveis(): Promise<CollectionEntry<'obras'>[]> {
  if (!publico(empresa.autorizacaoMSantos)) return [];
  const altura = (o: CollectionEntry<'obras'>) => publico(o.data.pavimentos) ?? 0;
  return (await getCollection('obras')).sort((a, b) => altura(b) - altura(a));
}

const dia = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const porExtenso = (d: Date) => dia.format(d).replace(/^1 /, '1º ');
export const iso = (d: Date) => d.toISOString().slice(0, 10);
