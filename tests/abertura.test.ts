import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plantaCss, tomada } from '../src/abertura/camera.ts';
import { EMBASAMENTO, FOLHA, PAVIMENTOS, pilaresBase, pilaresTorre, trechos } from '../src/abertura/modelo.ts';
import { plantaSvg } from '../src/abertura/planta.ts';

const telas = [
  [1440, 900, false],
  [1920, 1080, false],
  [844, 390, false],
  [390, 844, true],
  [360, 640, true],
] as const;

test('o primeiro quadro do 3D tem a mesma escala da planta em CSS', () => {
  const css = plantaCss(FOLHA);
  for (const [w, h, retrato] of telas) {
    const [, porH, porW] = /min\(([\d.]+)cqh,([\d.]+)cqw\)/.exec(retrato ? css.retrato : css.paisagem)!;
    const noCss = Math.min((Number(porH) * h) / 100, (Number(porW) * w) / 100);
    const t = tomada(0, w, h, retrato);
    const no3d = h / (2 * Math.tan((t.fov * Math.PI) / 360) * t.distancia);
    assert.equal(t.inclinacao, 0);
    assert.equal(t.giro, 0);
    assert.ok(Math.abs(noCss - no3d) < 0.01, `${w}x${h}: ${noCss} e ${no3d}`);
  }
});

test('a folha inteira cabe na tela no primeiro quadro', () => {
  for (const [w, h, retrato] of telas) {
    const t = tomada(0, w, h, retrato);
    const u = h / (2 * Math.tan((t.fov * Math.PI) / 360) * t.distancia);
    assert.ok(t.cx * w + FOLHA.x * u >= 0 && t.cx * w + (FOLHA.x + FOLHA.largura) * u <= w, `${w}x${h}`);
  }
});

test('as etapas não se sobrepõem', () => {
  const t = Object.values(trechos);
  t.forEach(([a, b], i) => {
    assert.ok(a < b);
    if (i > 0) assert.ok(a >= t[i - 1]![1]);
  });
});

test('modelo: todo pilar da torre existe no embasamento', () => {
  assert.ok(EMBASAMENTO < PAVIMENTOS);
  for (const p of pilaresTorre) assert.ok(pilaresBase.includes(p));
});

test('a planta diz que é ilustrativa', () => assert.match(plantaSvg(), /Desenho ilustrativo/));
