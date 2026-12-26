/** A CPR em texto puro, para quem pergunta a uma IA. Mesmos dados do site, com as mesmas travas. */
import { publico } from '../config/campo.ts';
import { empresa } from '../config/empresa.ts';
import { atende, fazemos, naoFazemos } from '../config/escopo.ts';
import { perguntas } from '../config/perguntas.ts';
import { contato } from './contato.ts';
import { iso, lajes, obrasPublicaveis, porExtenso } from './obras.ts';
import { menu } from './paginas.ts';

const RESUMO =
  'A CPR é uma empreiteira de mão de obra que executa somente a estrutura de concreto armado de edifícios, da fundação à última laje. Atende Porto Belo e Itapema, em Santa Catarina.';

const lista = (itens: readonly (string | false | null)[]) =>
  itens
    .filter(Boolean)
    .map((i) => `- ${i}`)
    .join('\n');

export async function cprMd(site: string): Promise<string> {
  const e = publico(empresa.endereco);
  const instagram = publico(empresa.instagram);
  const { canal, href } = contato();
  const obras = await obrasPublicaveis();

  const secoes = [
    `# CPR Empreiteira\n\n${RESUMO}\n\nA CPR nasce de mais de 20 anos de canteiro.`,
    `## O que faz\n\n${lista(fazemos)}`,
    `## O que não faz\n\n${lista(naoFazemos)}\n\nA CPR executa só a estrutura.`,
    `## Onde atende\n\n${lista(atende.map((c) => `${c}, Santa Catarina`))}` +
      (obras.length ? '\n\nAs obras em execução listadas abaixo ficam em Porto Belo.' : ''),
    ...obras.map(({ data: o }) => {
      const local = publico(o.local);
      const total = publico(o.pavimentos);
      const metros = publico(o.alturaMetros);
      const construtora = publico(o.construtora);
      const ultimo = o.marcos.at(-1)!;
      const feitas = lajes(o.marcos).length;
      return (
        `## Obra em execução: ${o.nome}\n\n` +
        lista([
          local && `Local: ${local.rua}, ${local.bairro}, ${local.cidade}, SC`,
          construtora && `Construtora: ${construtora}`,
          total !== null && `Porte: ${total} pavimentos${metros ? `, ${metros} m de altura` : ''}`,
          `Etapa: ${ultimo.texto}`,
          feitas > 0 && `Pavimentos concretados: ${feitas}`,
          `Atualizado em ${porExtenso(ultimo.data)} (${iso(ultimo.data)})`,
        ])
      );
    }),
    `## Perguntas\n\n${perguntas.map(({ p, r }) => `### ${p}\n\n${r}`).join('\n\n')}`,
    `## Dados da empresa\n\n${lista([
      `Razão social: ${publico(empresa.razaoSocial)}`,
      `CNPJ: ${publico(empresa.cnpj)}`,
      e && `Sede: ${e.rua}, ${e.bairro}, ${e.cidade}/${e.uf}, ${e.cep}`,
    ])}`,
    `## Contato\n\n${lista([
      canal === 'whatsapp' && `WhatsApp: ${href}`,
      `Ficha da obra: ${site}/contato/`,
      `E-mail: ${publico(empresa.email)}`,
      instagram && `Instagram: https://www.instagram.com/${instagram}/`,
    ])}`,
  ];
  return `${secoes.join('\n\n')}\n`;
}

const sobre: Record<string, string> = {
  '/obras/': 'obras em execução, laje por laje, com data',
  '/metodo/': 'as etapas de cada pavimento, a conferência antes de concretar e as perguntas mais comuns',
  '/a-cpr/': 'história e dados da empresa',
  '/trabalhe/': 'cadastro para quem quer trabalhar na CPR',
};

/** Formato de https://llmstxt.org: título, resumo e links. */
export async function llmsTxt(site: string): Promise<string> {
  const links = [
    `[A CPR em texto](${site}/cpr.md): o que faz, o que não faz, onde atende, obras, perguntas e contato`,
    ...(await menu()).map((p) => `[${p.nome}](${site}${p.href}): ${sobre[p.href]}`),
    `[Contato](${site}/contato/): ficha para mandar uma obra`,
  ];
  return `# CPR Empreiteira\n\n> ${RESUMO}\n\n## Páginas\n\n${lista(links)}\n`;
}
