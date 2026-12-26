import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { empresa } from '../src/config/empresa.ts';
import { contato } from '../src/lib/contato.ts';
import { corte } from '../src/lib/corte.ts';
import { proibidas } from '../src/lib/proibidas.ts';

test('lista proibida pega o que deve e deixa passar o resto', () => {
  for (const t of ['Vitreo 271', 'a Zig', 'há 20 anos no mercado', '25 anos', 'Excelência', 'é referência', 'o melhor', 'seu sonho'])
    assert.equal(proibidas(t).length, 1, t);
  for (const t of ['A CPR nasce de mais de 20 anos de canteiro.', 'ziguezague', 'preferências', 'melhorar'])
    assert.deepEqual(proibidas(t), [], t);
});

// O build confere o que saiu; aqui entram também as seções que ainda esperam autorização.
test('nenhum texto-fonte tem palavra proibida', async () => {
  const src = new URL('../src/', import.meta.url);
  for (const nome of await readdir(src, { recursive: true })) {
    if (!/\.(astro|yaml|md)$/.test(nome)) continue;
    const texto = (await readFile(new URL(nome, src), 'utf8')).replace(/\/\*[\s\S]*?\*\/|^\s*(\/\/|#).*$/gm, '');
    assert.deepEqual(proibidas(texto), [], nome);
  }
});

test('corte: total desconhecido leva linha de ruptura', () => {
  assert.doesNotMatch(corte(2, 26).svg, /class="fino"/);
  assert.match(corte(1, null).svg, /class="fino"/);
  assert.ok(corte(2, 26).altura > corte(1, null).altura);
});

test('ficha por e-mail já abre com os campos', () => {
  const { href } = contato('ficha', { ...empresa, whatsapp: { v: null, s: 'aviso' } });
  const corpo = new URL(href).searchParams.get('body')!;
  for (const c of ['Cidade:', 'Pavimentos:', 'Link do projeto:']) assert.ok(corpo.includes(c));
});
