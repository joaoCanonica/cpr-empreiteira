/**
 * Uma entrada por laje concretada, da primeira para a última, com o marco que a registrou.
 * A data do marco é a do registro: a laje foi concretada até aquele dia, não necessariamente nele.
 */
export function lajes<M extends { executados?: number | undefined }>(marcos: readonly M[]): { n: number; marco: M }[] {
  const feitas: { n: number; marco: M }[] = [];
  for (const marco of marcos) {
    while (feitas.length < (marco.executados ?? 0)) feitas.push({ n: feitas.length + 1, marco });
  }
  return feitas;
}
