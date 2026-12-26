import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { lerCores, minimo, pares, razao } from '../src/lib/contraste.ts';

const cores = lerCores(await readFile(new URL('../src/styles/tokens.css', import.meta.url), 'utf8'));

test('razão de contraste confere com a WCAG', () => {
  assert.equal(razao('#000000', '#ffffff'), 21);
  assert.equal(razao('#767676', '#ffffff').toFixed(2), '4.54');
});

for (const p of pares) {
  test(`AA: ${p.frente} sobre ${p.fundo} (${p.uso})`, () => {
    const r = razao(cores[p.frente]!, cores[p.fundo]!);
    assert.ok(r >= minimo[p.uso], `${r.toFixed(2)} abaixo de ${minimo[p.uso]}`);
  });
}
