import { obrasPublicaveis } from './obras.ts';

const arquivos = Object.keys(import.meta.glob('../pages/**/*.astro'));

/** Link para página futura só aparece quando ela for criada. */
export const existe = (rota: string) =>
  arquivos.some((a) => a === `../pages${rota}.astro` || a === `../pages${rota}/index.astro`);

const paginas = [
  { href: '/obras/', nome: 'Obras' },
  { href: '/metodo/', nome: 'Método' },
  { href: '/a-cpr/', nome: 'A CPR' },
  { href: '/trabalhe/', nome: 'Trabalhe na CPR' },
];

export async function menu() {
  // /obras depende da autorização da M. Santos, não só do arquivo.
  const temObras = (await obrasPublicaveis()).length > 0;
  return paginas.filter((p) => (p.href === '/obras/' ? temObras : existe(p.href.slice(0, -1))));
}
