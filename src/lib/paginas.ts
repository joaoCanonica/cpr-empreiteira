/** Páginas que já existem. Link para página futura só aparece quando ela for criada. */
const arquivos = Object.keys(import.meta.glob('../pages/**/*.astro'));

export const existe = (rota: string) =>
  arquivos.some((a) => a === `../pages${rota}.astro` || a === `../pages${rota}/index.astro`);
