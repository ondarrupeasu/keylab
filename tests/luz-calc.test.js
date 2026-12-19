// node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const { analyze, paint, places, CLS } = require('../luz-calc.js');

const W = 480, H = 270;
const FULL = [[0.05, 0.05], [0.95, 0.05], [0.95, 0.95], [0.05, 0.95]];
const enc = (l) => Math.max(0, Math.min(255, Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055))));
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
const GREEN = [0.05, 0.25, 0.07], BLUE = [0.02, 0.07, 0.3], GREY = [0.25, 0.25, 0.25];

// stops(u,v) = luz en diafragmas respecto al nivel base; over(u,v) = color delante (actor) o null
function scene({ base = GREEN, stops = () => 0, over = () => null, gain = 1, noise = 6 } = {}) {
  seed = 1;
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + 0.5) / W, v = (y + 0.5) / H, i = (y * W + x) * 4;
    const o = over(u, v), k = gain * (o ? 1 : 2 ** stops(u, v)), c = o || base;
    for (let j = 0; j < 3; j++) data[i + j] = enc(c[j] * k) + rnd() * noise;
    data[i + 3] = 255;
  }
  return { data, width: W, height: H };
}
const run = (s, o = {}) => analyze(scene(s), { quad: FULL, tol: 0.25, ...o });

test('croma perfecto (verde, azul y gris) = parejo', () => {
  for (const [base, kind] of [[GREEN, 'g'], [BLUE, 'b'], [GREY, 'n']]) {
    const r = run({ base });
    assert.equal(r.verdict, 'even'); assert.equal(r.kind, kind);
    assert.equal(r.low, null); assert.equal(r.high, null);
    assert.ok(r.spread < 0.12, `spread ${r.spread}`);
  }
});

test('degradado de 2 diafragmas: no parejo, falta a la izquierda y sobra a la derecha', () => {
  const r = run({ stops: (u) => (u - 0.5) * 2 });
  assert.equal(r.verdict, 'uneven');
  assert.deepEqual(r.low.places, ['left']); assert.deepEqual(r.high.places, ['right']);
  assert.ok(Math.abs(r.spread - 1.75) < 0.2, `spread ${r.spread}`);
});

test('degradado leve de 0,6 diafragmas: casi; con tolerancia amplia, parejo; estricta, no', () => {
  const s = { stops: (u, v) => (v - 0.5) * 0.6 };
  assert.equal(run(s).verdict, 'almost');
  assert.equal(run(s, { tol: 0.5 }).verdict, 'even');
  assert.equal(run(s, { tol: 0.1 }).verdict, 'uneven');
});

test('mancha de luz en el centro: sobra luz en el centro', () => {
  const r = run({ stops: (u, v) => 1.2 * Math.exp(-(((u - 0.5) / 0.09) ** 2 + ((v - 0.5) / 0.14) ** 2)) });
  assert.notEqual(r.verdict, 'even');
  assert.deepEqual(r.high.places, ['c']); assert.equal(r.low, null);
});

test('esquina oscura: falta luz abajo a la derecha, con su cantidad', () => {
  const r = run({ stops: (u, v) => -1.5 * Math.max(0, Math.min(1, (u + v - 1.45) / 0.3)) });
  assert.notEqual(r.verdict, 'even');
  assert.deepEqual(r.low.places, ['br']); assert.equal(r.high, null);
  assert.ok(r.low.amount > 0.9 && r.low.amount < 1.6, `amount ${r.low.amount}`);
});

test('la medida no cambia si el móvil sube o baja la exposición', () => {
  const stops = (u) => (u - 0.5) * 1.2;
  const a = run({ stops, gain: 0.5 }), b = run({ stops, gain: 1.8 });
  assert.equal(a.verdict, b.verdict);
  assert.ok(Math.abs(a.spread - b.spread) < 0.1, `${a.spread} / ${b.spread}`);
});

test('un actor delante (piel, camisa blanca, pantalón negro) no cuenta', () => {
  const over = (u, v) => Math.abs(u - 0.5) > 0.12 || v < 0.2 ? null
    : v < 0.4 ? [0.45, 0.25, 0.18] : v < 0.7 ? [0.6, 0.6, 0.6] : [0.004, 0.004, 0.004];
  const r = run({ over });
  assert.equal(r.verdict, 'even');
  assert.ok(r.count.other > 0);
});

test('referencia tocada: todo se compara con ese punto y se avisa si es la rareza', () => {
  const stops = (u, v) => ((u - 0.2) ** 2 + (v - 0.3) ** 2 < 0.0025 ? 0.8 : 0);
  const r = run({ stops }, { ref: [0.2, 0.3] });
  assert.ok(r.pLow > 0.9); assert.deepEqual(r.low.places, ['most']); assert.equal(r.badRef, true);
  assert.equal(run({}, { ref: [0.5, 0.5] }).verdict, 'even');
});

test('imagen quemada y trozo quemado', () => {
  const r = run({ gain: 6 });
  assert.equal(r.verdict, 'unsure'); assert.equal(r.reason, 'burnt');
  const p = run({ stops: (u, v) => ((u - 0.8) ** 2 + (v - 0.2) ** 2 < 0.006 ? 3 : 0) });
  assert.ok(p.pBurnt > 0.005); assert.notEqual(p.verdict, 'even');
  assert.deepEqual(p.high.places, ['tr']); assert.equal(p.high.beyond, true);
});

test('imagen demasiado oscura, del todo o casi', () => {
  for (const gain of [0.001, 0.02, 0.08]) {
    const r = run({ gain, noise: 2 });
    assert.equal(r.verdict, 'unsure', `gain ${gain}`); assert.equal(r.reason, 'dark', `gain ${gain}`);
  }
});

test('sin croma en la zona: no se inventa un resultado', () => {
  const over = (u) => (u < 0.9 ? [0.45, 0.2, 0.12] : null);
  assert.equal(run({ over }, { ref: [0.93, 0.5] }).verdict, 'unsure');
});

test('la zona manda: lo de fuera no influye', () => {
  const s = { stops: (u) => (u > 0.7 ? -2 : 0) };
  assert.equal(run(s).verdict, 'uneven');
  assert.equal(run(s, { quad: [[0.1, 0.1], [0.6, 0.1], [0.6, 0.9], [0.1, 0.9]] }).verdict, 'even');
});

test('vertical y tamaños raros no rompen', () => {
  for (const [w, h] of [[271, 480], [96, 61], [480, 1]]) {
    const data = new Uint8ClampedArray(w * h * 4).fill(120);
    const r = analyze({ data, width: w, height: h }, { quad: FULL, tol: 0.25 });
    paint({ data, width: w, height: h }, r, new Uint8ClampedArray(w * h * 4));
  }
});

test('nombres de sitio', () => {
  assert.deepEqual(places([0, 2, 6, 8]), ['corners']);
  assert.deepEqual(places([0, 1, 2]), ['top']);
  assert.deepEqual(places([0, 3, 6, 2, 5, 8]), ['sides']);
  assert.deepEqual(places([0, 1, 2, 3, 6]), ['top', 'left']);
  assert.deepEqual(places([4]), ['c']);
});

test('mapa: gris si es parejo, azul lo oscuro, naranja lo claro, transparente fuera', () => {
  const img = scene({ stops: (u) => (u < 0.33 ? -1 : u > 0.66 ? 1 : 0) });
  const r = analyze(img, { quad: FULL, tol: 0.25 });
  const out = paint(img, r, new Uint8ClampedArray(W * H * 4));
  const px = (u, v) => out.slice((Math.floor(v * H) * W + Math.floor(u * W)) * 4).slice(0, 4);
  const [a, b, c, d] = [px(0.2, 0.5), px(0.5, 0.5), px(0.8, 0.5), px(0.01, 0.01)];
  assert.ok(a[2] > a[0] + 100); assert.ok(Math.abs(b[0] - b[2]) < 3); assert.ok(c[0] > c[2] + 100); assert.equal(d[3], 0);
  assert.equal(r.cls[0], CLS.OUT);
});
