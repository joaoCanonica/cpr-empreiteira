import { publico } from '../config/campo.ts';
import { empresa } from '../config/empresa.ts';
import { obrasPublicaveis } from './obras.ts';

const arquivos = Object.keys(import.meta.glob('../pages/**/*.astro'));

/** Link para página futura só aparece quando ela for criada. */
export const existe = (rota: string) =>
  arquivos.some((a) => a === `../pages${rota}.astro` || a === `../pages${rota}/index.astro`);

/** /trabalhe só existe quando a CPR confirma que quer receber currículos (astro.config.ts). */
export const trabalheAberto = publico(empresa.recebeCurriculos) === true;

const paginas = [
  { href: '/obras/', nome: 'Obras' },
  { href: '/metodo/', nome: 'Método' },
  { href: '/a-cpr/', nome: 'A CPR' },
  { href: '/trabalhe/', nome: 'Trabalhe' },
];

export async function menu() {
  // /obras depende da autorização da M. Santos, não só do arquivo.
  const temObras = (await obrasPublicaveis()).length > 0;
  const abertas: Record<string, boolean> = { '/obras/': temObras, '/trabalhe/': trabalheAberto };
  return paginas.filter((p) => abertas[p.href] ?? existe(p.href.slice(0, -1)));
}
