/**
 * Todo dado publicável carrega seu status.
 * confirmado: pode aparecer · aviso: não aparece, não trava · bloqueante: não aparece e trava a produção.
 */
export type Status = 'confirmado' | 'aviso' | 'bloqueante';

export type Campo<T> = { v: T; s: 'confirmado' } | { v: T | null; s: 'aviso' | 'bloqueante' };

/** Único jeito de levar um dado para a página: devolve null se não estiver confirmado. */
export function publico<T>(campo: Campo<T>): T | null {
  return campo.s === 'confirmado' ? campo.v : null;
}
