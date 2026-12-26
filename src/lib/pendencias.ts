import type { Campo, Status } from '../config/campo.ts';
import { empresa, oQuePedir, type Empresa } from '../config/empresa.ts';

export interface Pendencia {
  campo: string;
  status: Exclude<Status, 'confirmado'>;
  pedir: string;
}

/** Bloqueantes primeiro. */
export function pendencias(dados: Empresa = empresa): Pendencia[] {
  return (Object.entries(dados) as [keyof Empresa, Campo<unknown>][])
    .flatMap(([campo, { s }]) => (s === 'confirmado' ? [] : [{ campo, status: s, pedir: oQuePedir[campo] }]))
    .sort((a, b) => Number(b.status === 'bloqueante') - Number(a.status === 'bloqueante'));
}

export const bloqueantes = (dados: Empresa = empresa) =>
  pendencias(dados).filter((p) => p.status === 'bloqueante');
