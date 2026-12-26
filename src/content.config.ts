import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Mesmo contrato de src/config/campo.ts, para os arquivos de obra. */
const campo = <T extends z.ZodType>(valor: T) =>
  z.discriminatedUnion('s', [
    z.strictObject({ v: valor, s: z.literal('confirmado') }),
    z.strictObject({ v: valor.nullable(), s: z.literal('aviso') }),
    z.strictObject({ v: valor.nullable(), s: z.literal('bloqueante') }),
  ]);

/** Foto dentro de public/media e o dia em que foi publicada, para a legenda. */
const fotoDatada = z.strictObject({ arquivo: z.string().endsWith('.jpg'), data: z.coerce.date() });

const obras = defineCollection({
  loader: glob({ base: './src/content/obras', pattern: '*.yaml' }),
  schema: z.strictObject({
    nome: z.string(),
    construtora: campo(z.string()),
    local: campo(z.strictObject({ rua: z.string(), bairro: z.string(), cidade: z.literal('Porto Belo') })),
    pavimentos: campo(z.number().int().positive()),
    alturaMetros: campo(z.number().positive()),
    /** O número mais forte da obra, em uma frase. */
    destaque: campo(z.string().min(1)),
    /** Foto de qualidade A, em largura total. */
    capa: z.string().endsWith('.jpg'),
    galeria: z.array(fotoDatada),
    /** Do mais antigo para o mais novo. executados: lajes já concretadas naquela data, se mudou. */
    marcos: z
      .array(
        z.strictObject({
          data: z.coerce.date(),
          texto: z.string().min(1),
          executados: z.number().int().min(1).optional(),
          foto: fotoDatada.optional(),
        }),
      )
      .min(1)
      .refine((m) => m.every((x, i) => i === 0 || x.data >= m[i - 1]!.data), 'Marcos fora de ordem de data')
      .refine((m) => {
        const n = m.flatMap((x) => x.executados ?? []);
        return n.every((x, i) => i === 0 || x >= n[i - 1]!);
      }, 'executados não pode diminuir de um marco para o outro'),
  }),
});

export const collections = { obras };
