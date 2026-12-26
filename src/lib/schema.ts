/**
 * Dados estruturados (JSON-LD). Os tipos vêm do vocabulário oficial do schema.org: propriedade errada
 * não compila. Só entra dado confirmado no config.
 */
import type { BreadcrumbList, FAQPage, GeneralContractor, Graph, Thing, WebPage, WebSite } from 'schema-dts';
import { publico } from '../config/campo.ts';
import { empresa, type Empresa } from '../config/empresa.ts';
import { atende } from '../config/escopo.ts';

export interface Pagina {
  /** Com https:// e sem barra no fim. */
  site: string;
  /** Com barra no começo e no fim. */
  caminho: string;
  titulo: string;
  descricao: string;
  /** Nome no caminho de navegação. A home não tem. */
  trilha?: string | undefined;
  /** AAAA-MM-DD. Só quando a página mostra essa data. */
  atualizado?: string | undefined;
  extras?: Thing[] | undefined;
}

export function contratante(site: string, dados: Empresa = empresa): GeneralContractor {
  const e = publico(dados.endereco);
  const cnpj = publico(dados.cnpj);
  const instagram = publico(dados.instagram);
  const whatsapp = publico(dados.whatsapp);
  const email = publico(dados.email);
  const razao = publico(dados.razaoSocial);
  return {
    '@type': 'GeneralContractor',
    '@id': `${site}/#cpr`,
    name: 'CPR Empreiteira',
    ...(razao && { legalName: razao }),
    ...(cnpj && { taxID: cnpj }),
    description:
      'Empreiteira de mão de obra que executa somente a estrutura de concreto armado de edifícios, da fundação à última laje.',
    url: `${site}/`,
    logo: `${site}/media/brand/cpr-logo.svg`,
    image: `${site}/og.jpg`,
    ...(email && { email }),
    ...(whatsapp && { telephone: `+${whatsapp}` }),
    ...(e && {
      address: {
        '@type': 'PostalAddress',
        streetAddress: `${e.rua}, ${e.bairro}`,
        addressLocality: e.cidade,
        addressRegion: e.uf,
        postalCode: e.cep,
        addressCountry: 'BR',
      },
    }),
    areaServed: atende.map((name) => ({
      '@type': 'City',
      name,
      containedInPlace: { '@type': 'State', name: 'Santa Catarina' },
    })),
    ...(instagram && { sameAs: [`https://www.instagram.com/${instagram}/`] }),
  };
}

export function perguntas(site: string, lista: readonly { p: string; r: string }[]): FAQPage {
  return {
    '@type': 'FAQPage',
    '@id': `${site}/metodo/#perguntas`,
    inLanguage: 'pt-BR',
    mainEntity: lista.map(({ p, r }) => ({
      '@type': 'Question',
      name: p,
      acceptedAnswer: { '@type': 'Answer', text: r },
    })),
  };
}

export interface ObraSchema {
  id: string;
  nome: string;
  etapa: string;
  atualizado: string;
  local: { rua: string; bairro: string; cidade: string } | null;
}

/** Cada obra é um registro com data: é ele, e não o prédio, que tem dateModified. */
export function registroDeObra(site: string, o: ObraSchema): Thing {
  return {
    '@type': 'Article',
    '@id': `${site}/obras/#${o.id}`,
    headline: `${o.nome}: ${o.etapa}`,
    dateModified: o.atualizado,
    inLanguage: 'pt-BR',
    author: { '@id': `${site}/#cpr` },
    isPartOf: { '@id': `${site}/obras/#pagina` },
    about: {
      '@type': 'Place',
      name: o.nome,
      ...(o.local && {
        address: {
          '@type': 'PostalAddress',
          streetAddress: `${o.local.rua}, ${o.local.bairro}`,
          addressLocality: o.local.cidade,
          addressRegion: 'SC',
          addressCountry: 'BR',
        },
      }),
    },
  };
}

export function grafo({ site, caminho, titulo, descricao, trilha, atualizado, extras = [] }: Pagina): Graph {
  const url = site + caminho;
  const pagina: WebPage = {
    '@type': 'WebPage',
    '@id': `${url}#pagina`,
    url,
    name: titulo,
    description: descricao,
    inLanguage: 'pt-BR',
    isPartOf: { '@id': `${site}/#site` },
    about: { '@id': `${site}/#cpr` },
    ...(atualizado && { dateModified: atualizado }),
    ...(trilha && { breadcrumb: { '@id': `${url}#trilha` } }),
  };
  const siteInteiro: WebSite = {
    '@type': 'WebSite',
    '@id': `${site}/#site`,
    url: `${site}/`,
    name: 'CPR Empreiteira',
    inLanguage: 'pt-BR',
    publisher: { '@id': `${site}/#cpr` },
  };
  const navegacao: BreadcrumbList | false = !!trilha && {
    '@type': 'BreadcrumbList',
    '@id': `${url}#trilha`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${site}/` },
      { '@type': 'ListItem', position: 2, name: trilha, item: url },
    ],
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [contratante(site), siteInteiro, pagina, ...(navegacao ? [navegacao] : []), ...extras],
  };
}

/** "<" escapado: nenhum texto consegue fechar a tag script. */
export const paraScript = (g: Graph) => JSON.stringify(g).replaceAll('<', '\\u003c');
