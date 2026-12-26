import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { perguntas } from '../src/config/perguntas.ts';

const fonte = (p: string) => readFile(new URL(`../src/pages/${p}`, import.meta.url), 'utf8');

test('/metodo responde às quatro perguntas do vídeo', () => {
  for (const p of [
    'O que a CPR faz exatamente?',
    'Por que só focar na estrutura?',
    'Qual é o maior desafio na execução da estrutura?',
    'Como vocês garantem a qualidade?',
  ])
    assert.ok(perguntas.some((x) => x.p === p), p);
});

test('/a-cpr não traz nome, idade nem ano da sócia', async () => {
  const html = await fonte('a-cpr.astro');
  assert.doesNotMatch(html, /crislain|raiser|\b\d+ anos de idade|\b20(1\d|0\d)\b/i);
});
