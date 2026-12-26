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

test('sem domínio a produção não sai', () => {
  const semDominio = { ...empresa, dominio: { v: null, s: 'bloqueante' as const } };
  assert.ok(bloqueantes(semDominio).some((p) => p.campo === 'dominio'));
  assert.ok(empresa.dominio.s !== 'aviso');
});

test('confirmar um bloqueante tira da lista', () => {
  assert.ok(bloqueantes(liberada).every((p) => p.campo !== 'autorizacaoMSantos'));
});

test('contato: WhatsApp só quando confirmado, senão Ficha da Obra', () => {
  const numero = '5547999999999';
  const ficha = contato({ ...empresa, whatsapp: { v: numero, s: 'aviso' } });
  assert.equal(ficha.canal, 'ficha');
  assert.equal(ficha.href, '/contato/');
  const zap = contato({ ...empresa, whatsapp: { v: numero, s: 'confirmado' } });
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
