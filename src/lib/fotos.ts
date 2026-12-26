import manifest from '../../media.manifest.json';
import { motivoBloqueio, type Midia } from './midia.ts';

const fotos = new Map((manifest as Midia[]).filter((m) => m.arquivo.endsWith('.jpg')).map((m) => [m.arquivo, m]));

/** Nome sem a pasta media. Ex.: foto('equipe/uniforme-cpr-pb.jpg') */
export function foto(nome: string): Midia {
  const f = fotos.get(`media/${nome}`);
  if (!f) throw new Error(`Foto fora do media.manifest.json: ${nome}`);
  return f;
}

/** Nunca amplia: a maior largura é a do arquivo. */
export const larguras = (f: Midia) => [...[480, 720, 900, 1080, 1440].filter((l) => l < f.largura * 0.9), f.largura];

export const caminhoWebp = (f: Midia, largura: number) =>
  `${f.arquivo.replace(/^media\//, '').replace(/\.jpg$/, '')}-${largura}`;

/** Só existe versão otimizada do que o manifest libera. */
export const publicaveis = () => [...fotos.values()].filter((f) => motivoBloqueio(f) === null);
