/** Palavras que não podem aparecer no site. Motivos em CLAUDE.md, seção VERDADE. */
const lista: [RegExp, string][] = [
  [/vitreo/i, 'obra de outra empresa'],
  [/abc empreendimentos/i, 'outra empresa'],
  [/\bzig\b/i, 'outra empresa'],
  [/\bjotal\b/i, 'outra empresa'],
  [/\b25 anos\b/i, 'dado de outra empresa'],
  [/anos (no|de) mercado/i, 'o CNPJ é de 2023'],
  [/excel[êe]n(cia|te)/i, 'adjetivo'],
  [/(?<!\p{L})refer[êe]ncias?(?!\p{L})/iu, 'adjetivo'],
  [/\bmelhor(es)?\b/i, 'adjetivo'],
  [/\bsonhos?\b/i, 'clichê'],
  [/aggregateRating|numberOfEmployees/i, 'dado sem documento'],
];

export interface Achado {
  trecho: string;
  motivo: string;
}

export function proibidas(texto: string): Achado[] {
  return lista.flatMap(([padrao, motivo]) => {
    const m = padrao.exec(texto);
    return m ? [{ trecho: texto.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).trim(), motivo }] : [];
  });
}
