import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { publico } from '../src/config/campo.ts';
import { empresa } from '../src/config/empresa.ts';
import { contato } from '../src/lib/contato.ts';
import { motivoBloqueio, type Midia } from '../src/lib/midia.ts';
import { bloqueantes } from '../src/lib/pendencias.ts';

const manifest: Midia[] = JSON.parse(await readFile(new URL('../media.manifest.json', import.meta.url), 'utf8'));
const liberada = { ...empresa, autorizacaoMSantos: { v: true, s: 'confirmado' } } as const;

test('só dado confirmado é público', () => {
  assert.equal(publico({ v: 'x', s: 'confirmado' }), 'x');
  assert.equal(publico({ v: 'x', s: 'aviso' }), null);
  assert.equal(publico({ v: 'x', s: 'bloqueante' }), null);
});

test('confirmar um bloqueante tira da lista', () => {
  assert.ok(bloqueantes(liberada).every((p) => p.campo !== 'autorizacaoMSantos'));
});

test('contato: WhatsApp só quando confirmado, senão e-mail', () => {
  const numero = '5547999999999';
  const email = contato('obra', { ...empresa, whatsapp: { v: numero, s: 'aviso' } });
  assert.equal(email.canal, 'email');
  assert.equal(email.href, 'mailto:cpr.empconstrucao@gmail.com?subject=Estrutura%20da%20minha%20obra');
  const zap = contato('obra', { ...empresa, whatsapp: { v: numero, s: 'confirmado' } });
  assert.equal(zap.canal, 'whatsapp');
  assert.ok(zap.href.startsWith(`https://wa.me/${numero}?text=`));
});

test('mídia: autorização da M. Santos não libera pessoa sem autorização', () => {
  for (const m of manifest.filter((x) => x.pessoaIdentificavel && !x.autorizacao)) {
    assert.ok(motivoBloqueio(m, liberada), m.arquivo);
  }
});

test('mídia: referência nunca publica e toda foto tem alt e origem', () => {
  for (const m of manifest) {
    if (m.arquivo.includes('/referencia/')) assert.ok(motivoBloqueio({ ...m, autorizacao: true }, liberada));
    else assert.ok(m.alt, m.arquivo);
    assert.ok(m.origem, m.arquivo);
  }
});
