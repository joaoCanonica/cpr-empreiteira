import { publico } from '../config/campo.ts';
import { empresa, type Empresa } from '../config/empresa.ts';

export interface LinkContato {
  canal: 'whatsapp' | 'ficha';
  href: string;
  rotulo: string;
  /** Para o topo da página. */
  rotuloCurto: string;
}

/**
 * Único lugar do site que monta mailto: e wa.me.
 * WhatsApp confirmado no config: os botões do site usam WhatsApp. Senão, levam à Ficha da Obra.
 */
export function contato(dados: Empresa = empresa): LinkContato {
  const whatsapp = publico(dados.whatsapp);
  if (whatsapp) {
    return {
      canal: 'whatsapp',
      href: `https://wa.me/${whatsapp}?text=${encodeURIComponent('Olá. Quero falar sobre a estrutura de uma obra.')}`,
      rotulo: 'Falar no WhatsApp',
      rotuloCurto: 'WhatsApp',
    };
  }
  return { canal: 'ficha', href: '/contato/', rotulo: 'Mandar a minha obra', rotuloCurto: 'Mandar obra' };
}

export function linkEmail(dados: Empresa = empresa): string {
  const email = publico(dados.email);
  if (!email) throw new Error('E-mail não confirmado em src/config/empresa.ts');
  return `mailto:${email}`;
}
