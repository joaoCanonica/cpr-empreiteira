import assert from 'node:assert/strict';
import { test } from 'node:test';
import { receber } from '../src/lib/envio.ts';
import { ISCA, lerLink, mensagem, validar, limpar } from '../src/lib/ficha.ts';

const obra = {
  tipo: 'obra',
  cidade: 'Itapema',
  pavimentos: '18',
  etapa: 'Projeto',
  inicioMes: '3',
  inicioAno: '2027',
  link: 'drive.google.com/x',
  nome: 'Teste',
  empresa: 'Construtora Teste',
  contato: 'teste@exemplo.com',
};
const ambiente = { RESEND_API_KEY: 'chave-de-teste', EMAIL_REMETENTE: 'Site <site@exemplo.com>' };
let ip = 0;
const pedido = (corpo: unknown, cabecalhos: Record<string, string> = {}) =>
  new Request('https://site.exemplo/api/enviar', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-real-ip': `10.0.0.${++ip}`, ...cabecalhos },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
/** Serviço de e-mail falso: guarda o que receberia. */
function carteiro(status = 200) {
  const cartas: Record<string, unknown>[] = [];
  const buscar = (async (_: unknown, init: RequestInit) => {
    cartas.push(JSON.parse(init.body as string));
    return new Response('{}', { status });
  }) as typeof fetch;
  return { cartas, buscar };
}

test('envia a ficha completa e responde para o e-mail da pessoa', async () => {
  const { cartas, buscar } = carteiro();
  const r = await receber(pedido(obra), { ambiente, buscar });
  assert.equal(r.status, 200);
  assert.equal(cartas[0]!.reply_to, obra.contato);
  assert.deepEqual(cartas[0]!.to, ['cpr.empconstrucao@gmail.com']);
  assert.match(cartas[0]!.text as string, /Pavimentos: 18\n.*\nInício previsto: março de 2027\nLink do projeto: https:\/\/drive/);
});

test('sem chave ou com serviço fora do ar, avisa a falha', async () => {
  const { buscar } = carteiro(500);
  assert.equal((await receber(pedido(obra), { ambiente: {}, buscar })).status, 503);
  assert.equal((await receber(pedido(obra), { ambiente, buscar })).status, 502);
  const cai = (async () => Promise.reject(new Error('rede'))) as typeof fetch;
  assert.equal((await receber(pedido(obra), { ambiente, buscar: cai })).status, 502);
});

test('isca preenchida: finge que deu certo e não envia', async () => {
  const { cartas, buscar } = carteiro();
  assert.equal((await receber(pedido({ ...obra, [ISCA]: 'x' }), { ambiente, buscar })).status, 200);
  assert.equal(cartas.length, 0);
});

test('limite por IP: cinco em dez minutos', async () => {
  const { cartas, buscar } = carteiro();
  const mandar = (agora: number) =>
    receber(pedido(obra, { 'x-real-ip': '1.1.1.1' }), { ambiente, buscar, agora }).then((r) => r.status);
  for (let i = 0; i < 5; i++) assert.equal(await mandar(1000 + i), 200);
  assert.equal(await mandar(2000), 429);
  assert.equal(await mandar(2000 + 10 * 60_000), 200);
  assert.equal(cartas.length, 6);
});

test('recusa outro site, lixo, corpo gigante e currículo com /trabalhe fechado', async () => {
  const { cartas, buscar } = carteiro();
  const o = { ambiente, buscar };
  assert.equal((await receber(pedido(obra, { origin: 'https://outro.exemplo' }), o)).status, 403);
  assert.equal((await receber(pedido(obra, { origin: 'null' }), o)).status, 403);
  assert.equal((await receber(pedido('{quebrado'), o)).status, 400);
  assert.equal((await receber(pedido('null'), o)).status, 400);
  assert.equal((await receber(pedido({ ...obra, nome: 'x'.repeat(20_000) }), o)).status, 413);
  assert.equal((await receber(pedido({ tipo: 'trabalho' }), { ...o, trabalheAberto: false })).status, 400);
  assert.equal(cartas.length, 0);
});

test('sem JS: formulário comum recebe uma página', async () => {
  const { buscar } = carteiro();
  const r = await receber(
    new Request('https://site.exemplo/api/enviar', {
      method: 'POST',
      headers: { 'x-real-ip': '2.2.2.2' },
      body: new URLSearchParams({ ...obra, pavimentos: '' }),
    }),
    { ambiente, buscar },
  );
  assert.equal(r.status, 422);
  assert.match(await r.text(), /número de pavimentos/);
});

test('validação aponta cada campo', () => {
  assert.deepEqual(Object.keys(validar('obra', limpar('obra', {}))), [
    'cidade', 'pavimentos', 'etapa', 'inicio', 'nome', 'empresa', 'contato',
  ]);
  const com = (m: object) => Object.keys(validar('obra', limpar('obra', { ...obra, ...m })));
  assert.deepEqual(com({}), []);
  assert.deepEqual(com({ cidade: 'Outra' }), ['cidade']);
  assert.deepEqual(com({ pavimentos: '0' }), ['pavimentos']);
  assert.deepEqual(com({ inicioMes: 'indefinido', inicioAno: '', link: '' }), []);
  for (const c of ['47 99999-9999', '(47) 3333-4444', '+55 47 99999 9999']) assert.deepEqual(com({ contato: c }), []);
  for (const c of ['9999-9999', 'a@b', 'ligar 47999999999']) assert.deepEqual(com({ contato: c }), ['contato']);
});

test('link: aceita sem https e recusa o que não é página', () => {
  assert.equal(lerLink('drive.google.com/x'), 'https://drive.google.com/x');
  for (const l of ['javascript:alert(1)', 'projeto', 'file:///x']) assert.equal(lerLink(l), null);
});

test('quebra de linha não entra no assunto', () => {
  const m = mensagem('obra', limpar('obra', { ...obra, empresa: 'A\r\nBcc: x@y.com' }));
  assert.doesNotMatch(m.assunto, /[\r\n]/);
});
