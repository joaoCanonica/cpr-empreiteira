import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXEMPLO, falado, MAXIMO, recado } from '../src/lib/desvio.ts';

test('o recado muda por faixa', () => {
  assert.equal(recado(0), 'No prumo. Pode seguir.');
  assert.equal(recado(1), 'Parece pouco. O andar de cima já herda.');
  assert.match(recado(MAXIMO), /precisam corrigir/);
  assert.match(recado(EXEMPLO), /precisam corrigir/);
});

test('o valor falado concorda em número', () => {
  assert.equal(falado(0), 'no prumo');
  assert.equal(falado(1), '1 milímetro fora do eixo');
  assert.equal(falado(2), '2 milímetros fora do eixo');
});
