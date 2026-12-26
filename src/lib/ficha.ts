/**
 * Regras dos dois formulários. Usado no navegador e na função de envio: mesma validação, mesmos textos.
 * Não importar o config aqui: este arquivo vai para o navegador.
 */
export type Tipo = 'obra' | 'trabalho';
export type Dados = Record<string, string>;

export const SEM_DATA = 'indefinido';
export const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
export const MAX_PAVIMENTOS = 100;
export const OUTRA = 'Outra';
export const CIDADES = ['Porto Belo', 'Itapema', OUTRA];
export const ETAPAS = ['Projeto', 'Fundação', 'Estrutura iniciada'];
export const FUNCOES = ['Carpinteiro', 'Armador', 'Pedreiro', 'Servente', OUTRA];

/** Nome do campo e tamanho máximo. Nada fora desta lista chega ao e-mail. */
const CAMPOS: Record<Tipo, Record<string, number>> = {
  obra: {
    cidade: 40,
    cidadeOutra: 80,
    pavimentos: 3,
    etapa: 40,
    inicioMes: 12,
    inicioAno: 4,
    link: 400,
    nome: 100,
    empresa: 120,
    contato: 120,
  },
  trabalho: { funcao: 40, funcaoOutra: 60, nome: 100, cidade: 80, telefone: 30, experiencia: 200 },
};

const digitos = (s: string) => s.replace(/\D/g, '');
const ehEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
/** DDD e número, com ou sem 55. */
const ehTelefone = (s: string) => /^[\d\s()+.-]+$/.test(s) && /^(55)?\d{10,11}$/.test(digitos(s));

/** Aceita o link sem https://, como as pessoas colam. */
export function lerLink(s: string): string | null {
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : `https://${s}`);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : null;
  } catch {
    return null;
  }
}

export function limpar(tipo: Tipo, bruto: Record<string, unknown>): Dados {
  return Object.fromEntries(
    Object.entries(CAMPOS[tipo]).map(([nome, max]) => {
      const v = bruto[nome];
      // Uma linha só: quebra de linha em nome ou assunto não passa.
      return [nome, typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''];
    }),
  );
}

/** Erro por campo. A chave é o nome da pergunta na tela. */
export function validar(tipo: Tipo, d: Dados): Dados {
  const e: Dados = {};
  if (tipo === 'obra') {
    if (!CIDADES.includes(d.cidade!)) e.cidade = 'Escolha a cidade da obra.';
    else if (d.cidade === OUTRA && !d.cidadeOutra) e.cidade = 'Escreva o nome da cidade.';
    const n = Number(d.pavimentos);
    if (!/^\d+$/.test(d.pavimentos!) || n < 1 || n > MAX_PAVIMENTOS)
      e.pavimentos = `Escreva o número de pavimentos, de 1 a ${MAX_PAVIMENTOS}.`;
    if (!ETAPAS.includes(d.etapa!)) e.etapa = 'Escolha em que etapa a obra está.';
    if (d.inicioMes !== SEM_DATA) {
      const mes = Number(d.inicioMes);
      const ano = Number(d.inicioAno);
      if (!(mes >= 1 && mes <= 12)) e.inicio = 'Escolha o mês, ou "Ainda sem data".';
      else if (!/^\d{4}$/.test(d.inicioAno!) || ano < 2015 || ano > 2050)
        e.inicio = 'Escreva o ano com quatro números. Exemplo: 2027.';
    }
    if (d.link && !lerLink(d.link)) e.link = 'Este link não parece completo. Exemplo: https://drive.google.com/...';
    if (!d.nome) e.nome = 'Escreva o seu nome.';
    if (!d.empresa) e.empresa = 'Escreva o nome da empresa.';
    if (!ehEmail(d.contato!) && !ehTelefone(d.contato!))
      e.contato = 'Escreva um e-mail ou um telefone com DDD. Exemplo: 47 99999-9999.';
  } else {
    if (!FUNCOES.includes(d.funcao!)) e.funcao = 'Escolha a sua função.';
    else if (d.funcao === OUTRA && !d.funcaoOutra) e.funcao = 'Escreva qual é a sua função.';
    if (!d.nome) e.nome = 'Escreva o seu nome.';
    if (!d.cidade) e.cidade = 'Escreva a cidade onde você mora.';
    if (!ehTelefone(d.telefone!)) e.telefone = 'Escreva o telefone com DDD. Exemplo: 47 99999-9999.';
    if (!d.experiencia) e.experiencia = 'Conte a sua experiência em uma linha.';
  }
  return e;
}

export interface Mensagem {
  assunto: string;
  texto: string;
  /** Só quando a pessoa deixou e-mail. */
  responderPara: string | null;
}

/** O mesmo texto vai no e-mail da função e no e-mail de reserva. */
export function mensagem(tipo: Tipo, d: Dados): Mensagem {
  const linhas = (pares: [string, string | undefined][]) => pares.map(([r, v]) => `${r}: ${v || '-'}`).join('\n');
  if (tipo === 'trabalho') {
    const funcao = d.funcao === OUTRA ? d.funcaoOutra : d.funcao;
    return {
      assunto: `Quero trabalhar na CPR: ${funcao || 'função a informar'}`,
      texto: linhas([
        ['Função', funcao],
        ['Nome', d.nome],
        ['Cidade', d.cidade],
        ['Telefone', d.telefone],
        ['Experiência', d.experiencia],
      ]),
      responderPara: null,
    };
  }
  const cidade = d.cidade === OUTRA ? d.cidadeOutra : d.cidade;
  const mes = MESES[Number(d.inicioMes) - 1];
  return {
    assunto: `Ficha da obra: ${[cidade, d.pavimentos && `${d.pavimentos} pavimentos`, d.empresa].filter(Boolean).join(', ')}`,
    texto: linhas([
      ['Cidade', cidade],
      ['Pavimentos', d.pavimentos],
      ['Etapa da obra', d.etapa],
      ['Início previsto', d.inicioMes === SEM_DATA ? 'ainda sem data' : mes && `${mes} de ${d.inicioAno}`],
      ['Link do projeto', (d.link && lerLink(d.link)) || d.link],
      ['Nome', d.nome],
      ['Empresa', d.empresa],
      ['Contato', d.contato],
    ]),
    responderPara: d.contato && ehEmail(d.contato) ? d.contato : null,
  };
}

/** Campo invisível. Gente não preenche; robô preenche. */
export const ISCA = 'complemento_interno';
