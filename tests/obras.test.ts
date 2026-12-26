import assert from 'node:assert/strict';
import { test } from 'node:test';
import { corte } from '../src/lib/corte.ts';
import { lajes } from '../src/lib/lajes.ts';

test('cada laje fica com o primeiro marco que a registrou', () => {
  const m = [{ t: 'a' }, { t: 'b', executados: 1 }, { t: 'c' }, { t: 'd', executados: 3 }];
  assert.deepEqual(lajes(m).map((l) => [l.n, l.marco.t]), [[1, 'b'], [2, 'd'], [3, 'd']]);
  assert.deepEqual(lajes([{}]), []);
});

test('corte: uma faixa tocável por laje concretada, sem sobrepor', () => {
  const { faixas, svg } = corte(3, 26, { largura: 320, andar: 30 });
  assert.equal(svg.match(/data-andar/g)?.length, 3);
  faixas.forEach((f, i) => {
    if (i > 0) assert.ok(Math.abs(f.topo + f.altura - faixas[i - 1]!.topo) < 1e-6);
  });
});

test('corte: prédio pronto não tem tracejado', () => {
  assert.match(corte(26, 26).svg, /class="futuro" d=""/);
});
