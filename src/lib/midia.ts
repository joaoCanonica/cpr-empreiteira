import { publico } from '../config/campo.ts';
import { empresa, type Empresa } from '../config/empresa.ts';

export interface Midia {
  /** Caminho a partir de public/. */
  arquivo: string;
  largura: number;
  altura: number;
  origem: string;
  /** A: tela cheia · B: blocos médios · C: só referência, nunca publica. */
  qualidade: 'A' | 'B' | 'C';
  /** Rosto, mesmo parcial, ou nome em capacete. */
  pessoaIdentificavel: boolean;
  /** Autorização de imagem por escrito. */
  autorizacao: boolean;
  /** Mostra obra ou marca da M. Santos. */
  dependeMSantos: boolean;
  alt: string;
}

/** Devolve o motivo do bloqueio, ou null se a mídia pode ir ao ar. */
export function motivoBloqueio(m: Midia, dados: Empresa = empresa): string | null {
  if (m.qualidade === 'C') return 'só referência';
  if (m.pessoaIdentificavel && !m.autorizacao) return 'pessoa identificável sem autorização';
  if (m.dependeMSantos && !publico(dados.autorizacaoMSantos)) return 'falta autorização da M. Santos';
  if (!m.alt.trim()) return 'sem texto alternativo';
  return null;
}
