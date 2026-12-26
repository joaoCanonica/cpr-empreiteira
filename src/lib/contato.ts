import { publico } from '../config/campo.ts';
import { empresa, type Empresa } from '../config/empresa.ts';

export type Contexto = 'obra' | 'ficha' | 'trabalho';

const mensagens: Record<Contexto, { assunto: string; texto: string }> = {
  obra: { assunto: 'Estrutura da minha obra', texto: 'Olá. Quero falar sobre a estrutura de uma obra.' },
  ficha: {
    assunto: 'Estrutura da minha obra',
    texto: 'Cidade:\nPavimentos:\nEtapa da obra:\nInício previsto:\nLink do projeto:\n\nNome e empresa:\n',
  },
  trabalho: { assunto: 'Quero trabalhar na CPR', texto: 'Olá. Quero trabalhar na CPR.' },
};

export interface LinkContato {
  canal: 'whatsapp' | 'email';
  href: string;
  rotulo: string;
  /** Para o topo da página. */
  rotuloCurto: string;
}

/**
 * Único lugar do site que monta mailto: e wa.me.
 * WhatsApp confirmado no config: o site inteiro usa WhatsApp. Senão, e-mail.
 */
export function contato(contexto: Contexto = 'obra', dados: Empresa = empresa): LinkContato {
  const { assunto, texto } = mensagens[contexto];

  const whatsapp = publico(dados.whatsapp);
  if (whatsapp) {
    return {
      canal: 'whatsapp',
      href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`,
      rotulo: 'Falar no WhatsApp',
      rotuloCurto: 'WhatsApp',
    };
  }

  const email = publico(dados.email);
  if (!email) throw new Error('Nenhum canal de contato confirmado em src/config/empresa.ts');
  return {
    canal: 'email',
    href:
      `mailto:${email}?subject=${encodeURIComponent(assunto)}` +
      // quebra de linha em mailto: é CRLF (RFC 6068)
      (contexto === 'ficha' ? `&body=${encodeURIComponent(texto.replaceAll('\n', '\r\n'))}` : ''),
    rotulo: contexto === 'trabalho' ? 'Escrever por e-mail' : 'Enviar projeto por e-mail',
    rotuloCurto: contexto === 'trabalho' ? 'Escrever' : 'Enviar projeto',
  };
}
