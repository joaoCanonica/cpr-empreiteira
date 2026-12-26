import type { Campo } from './campo.ts';

export interface Endereco {
  rua: string;
  bairro: string;
  cidade: string;
  uf: string;
  cep: string;
}

export interface Empresa {
  razaoSocial: Campo<string>;
  cnpj: Campo<string>;
  endereco: Campo<Endereco>;
  email: Campo<string>;
  /** Só o usuário, sem @. */
  instagram: Campo<string>;
  /** Só dígitos, com 55 e DDD. Ex.: 5547999999999 */
  whatsapp: Campo<string>;
  responsavelTecnico: Campo<string>;
  socia: Campo<string>;
  /** Com https:// e sem barra no fim. Sem ele a produção não sai: faltariam canonical, sitemap, dados do Google e imagem de compartilhamento. */
  dominio: Campo<string>;
  /** Entrevista de 14/12, original sem marca do Instagram. Caminho a partir de public/, também no media.manifest.json. */
  videoEntrevista: Campo<string>;
  /** A CPR quer receber currículos pelo site. Sem isto, /trabalhe não existe. */
  recebeCurriculos: Campo<true>;
  /** Prazo de guarda dos dados dos formulários. Ex.: '12 meses' */
  prazoDeGuarda: Campo<string>;
  /** Autorização escrita para citar e mostrar Vega e Square. */
  autorizacaoMSantos: Campo<true>;
  /** Aprovação da história e da frase "era só um desenho". */
  historiaAprovada: Campo<true>;
}

export const empresa: Empresa = {
  razaoSocial: { v: 'Empreiteira de Mão de Obra CPR LTDA', s: 'confirmado' },
  cnpj: { v: '52.296.602/0001-31', s: 'confirmado' },
  endereco: {
    v: { rua: 'Rua dos Imigrantes, 191', bairro: 'Centro', cidade: 'Nova Trento', uf: 'SC', cep: '88270-000' },
    s: 'confirmado',
  },
  email: { v: 'cpr.empconstrucao@gmail.com', s: 'confirmado' },
  instagram: { v: 'cpr.emp', s: 'confirmado' },
  whatsapp: { v: null, s: 'aviso' },
  responsavelTecnico: { v: null, s: 'aviso' },
  socia: { v: null, s: 'aviso' },
  dominio: { v: null, s: 'bloqueante' },
  videoEntrevista: { v: null, s: 'aviso' },
  recebeCurriculos: { v: null, s: 'aviso' },
  prazoDeGuarda: { v: null, s: 'aviso' },
  autorizacaoMSantos: { v: null, s: 'bloqueante' },
  historiaAprovada: { v: null, s: 'bloqueante' },
};

/** O que pedir à cliente para cada campo que ainda não está confirmado. */
export const oQuePedir: Record<keyof Empresa, string> = {
  razaoSocial: 'Confirmar a razão social',
  cnpj: 'Confirmar o CNPJ',
  endereco: 'Confirmar o endereço',
  email: 'Confirmar o e-mail',
  instagram: 'Confirmar o Instagram',
  whatsapp: 'WhatsApp comercial, com DDD',
  responsavelTecnico: 'Responsável técnico e registro no CREA',
  socia: 'Autorização para citar o nome da sócia',
  dominio: 'Domínio do site, com https:// e sem barra no fim',
  videoEntrevista: 'Vídeo original da entrevista de 14/12 e autorização de imagem',
  recebeCurriculos: 'Confirmar se quer receber currículos pelo site e quem vai ler',
  prazoDeGuarda: 'Por quanto tempo guardar os dados recebidos pelos formulários',
  autorizacaoMSantos: 'Autorização da M. Santos para citar e mostrar Vega e Square',
  historiaAprovada: 'Aprovação da história e da frase "era só um desenho"',
};
