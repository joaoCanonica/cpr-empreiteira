import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { empresa } from '../src/config/empresa.ts';
import { contratante, grafo, paraScript, perguntas } from '../src/lib/schema.ts';
import { imagemOg } from '../src/og/imagem.ts';
import { ALT, ALTURA, LARGURA } from '../src/og/medidas.ts';
import { proibidas } from '../src/lib/proibidas.ts';

const site = 'https://exemplo.com.br';

test('empresa: CNPJ, sede em Nova Trento e atendimento em Porto Belo e Itapema', () => {
  const c = JSON.parse(JSON.stringify(contratante(site)));
  assert.equal(c['@type'], 'GeneralContractor');
  assert.equal(c.taxID, '52.296.602/0001-31');
  assert.equal(c.address.addressLocality, 'Nova Trento');
  assert.deepEqual(c.areaServed.map((a: { name: string }) => a.name), ['Porto Belo', 'Itapema']);
  assert.deepEqual(c.sameAs, ['https://www.instagram.com/cpr.emp/']);
  assert.equal(c.telephone, undefined);
});

test('telefone só entra com o WhatsApp confirmado', () => {
  const v = '5547999999999';
  const tel = (s: 'aviso' | 'confirmado') =>
    JSON.parse(JSON.stringify(contratante(site, { ...empresa, whatsapp: { v, s } }))).telephone;
  assert.equal(tel('aviso'), undefined);
  assert.equal(tel('confirmado'), `+${v}`);
});

test('caminho de navegação existe nas internas e não na home', () => {
  const base = { site, titulo: 't', descricao: 'd' };
  const tipos = (g: object) => (JSON.parse(JSON.stringify(g))['@graph'] as { '@type': string }[]).map((x) => x['@type']);
  assert.ok(!tipos(grafo({ ...base, caminho: '/' })).includes('BreadcrumbList'));
  assert.ok(tipos(grafo({ ...base, caminho: '/metodo/', trilha: 'Método' })).includes('BreadcrumbList'));
});

test('texto não fecha a tag script e não traz palavra proibida', () => {
  const g = grafo({ site, caminho: '/', titulo: '</script>', descricao: 'd', extras: [perguntas(site, [])] });
  assert.ok(!paraScript(g).includes('</script'));
  assert.deepEqual(proibidas(paraScript(g)), []);
});

test('imagem de compartilhamento tem 1200×630 e o aviso de 3D ilustrativo', async () => {
  const m = await sharp(await imagemOg()).metadata();
  assert.deepEqual([m.width, m.height, m.format], [LARGURA, ALTURA, 'jpeg']);
  assert.match(ALT, /Modelo 3D ilustrativo/);
});
