/* KeyLab · Mapa de luz — cálculo puro (sin DOM), probado en tests/luz-calc.test.js.
 *
 * Idea: dentro de UN fotograma toda la imagen lleva la misma exposición, así que comparar zonas entre sí
 * vale aunque el móvil decida la exposición por su cuenta. Se mide log2(valor / referencia) en luz lineal,
 * o sea, diafragmas APROXIMADOS (el móvil aplica su propia curva de contraste, no es un fotómetro).
 */
(function (root) {
  'use strict';

  // Clases de celda
  const OUT = 0;     // fuera de la zona marcada
  const OTHER = 1;   // dentro, pero no es croma (actor, pie, cinta…): no cuenta
  const BURNT = 2;   // quemada: no se puede medir
  const DARK = 3;    // croma casi a oscuras: no se puede medir
  const OK = 4;      // croma medible
  const BLACK = 5;   // negro sin color: croma sin luz o algo negro delante, no se sabe
  const EDGE = 6;    // croma pegado al actor: no se mide, pero se pinta con el color de al lado

  const CLIP = 251;          // nivel 0-255 a partir del cual un canal se da por quemado
  const DARK_LIN = 0.012;    // ~28/255: por debajo manda el ruido
  const BLACK_LIN = 0.003;   // ~10/255: ni siquiera se distingue el color
  const LOW_REF_LIN = 0.03;  // ~48/255: referencia tan oscura que la medida no es fiable

  const LIN = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const c = i / 255;
    LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }

  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // Cuánto destaca el canal `k` sobre los otros dos (0 = gris, 1 = color puro)
  function excess(r, g, b, k) {
    const dom = k === 0 ? r : k === 1 ? g : b;
    const rest = k === 0 ? Math.max(g, b) : k === 1 ? Math.max(r, b) : Math.max(r, g);
    return dom > 0 ? (dom - rest) / dom : 0;
  }

  function percentile(sorted, p) {
    if (!sorted.length) return 0;
    return sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))];
  }

  /* img: {data, width, height} RGBA 8 bits.
   * opts.quad: [[x,y]×4] normalizado 0..1 · opts.ref: [x,y] normalizado o null (automática)
   * opts.tol: tolerancia en diafragmas (±). */
  function analyze(img, opts) {
    const { data, width: w, height: h } = img;
    const { quad, ref = null, tol = 0.25 } = opts;
    const cs = Math.max(1, Math.round(Math.max(w, h) / 96));
    const gw = Math.ceil(w / cs), gh = Math.ceil(h / cs), n = gw * gh;

    // 1) media por celda, en luz lineal
    const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
    const clip = new Float32Array(n), white = new Float32Array(n);
    for (let cy = 0; cy < gh; cy++) {
      const y1 = Math.min(h, (cy + 1) * cs);
      for (let cx = 0; cx < gw; cx++) {
        const x1 = Math.min(w, (cx + 1) * cs);
        let r = 0, g = 0, b = 0, c = 0, wh = 0, k = 0;
        for (let y = cy * cs; y < y1; y++) {
          for (let x = cx * cs, i = (y * w + x) * 4; x < x1; x++, i += 4) {
            const pr = data[i], pg = data[i + 1], pb = data[i + 2];
            r += LIN[pr]; g += LIN[pg]; b += LIN[pb]; k++;
            if (pr >= CLIP || pg >= CLIP || pb >= CLIP) {
              c++;
              if (pr >= 240 && pg >= 240 && pb >= 240) wh++;
            }
          }
        }
        const i = cy * gw + cx;
        R[i] = r / k; G[i] = g / k; B[i] = b / k; clip[i] = c / k; white[i] = wh / k;
      }
    }

    // 2) zona marcada
    const cls = new Uint8Array(n);
    const zone = [];
    for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) {
      if (inPoly(Math.min(1, (cx + 0.5) * cs / w), Math.min(1, (cy + 0.5) * cs / h), quad)) zone.push(cy * gw + cx);
    }

    // 3) qué color de croma es: el del punto tocado o, sin punto, el que más abunda
    const refCells = [];
    let kind = 'n';
    const kindOf = (r, g, b) => {
      const k = g >= r && g >= b ? 1 : b >= r ? 2 : 0;
      return excess(r, g, b, k) > 0.22 ? 'rgb'[k] : 'n';
    };
    if (ref) {
      const rad = Math.max(1, Math.round(Math.max(gw, gh) * 0.02));
      const rx = Math.min(gw - 1, Math.floor(ref[0] * w / cs)), ry = Math.min(gh - 1, Math.floor(ref[1] * h / cs));
      let r = 0, g = 0, b = 0;
      for (let y = Math.max(0, ry - rad); y <= Math.min(gh - 1, ry + rad); y++)
        for (let x = Math.max(0, rx - rad); x <= Math.min(gw - 1, rx + rad); x++) {
          const i = y * gw + x;
          refCells.push(i); r += R[i]; g += G[i]; b += B[i];
        }
      kind = kindOf(r, g, b);
    } else {
      let ng = 0, nb = 0;
      for (const i of zone) {
        if (Math.max(R[i], G[i], B[i]) < BLACK_LIN) continue;
        const k = kindOf(R[i], G[i], B[i]);
        if (k === 'g') ng++; else if (k === 'b') nb++;
      }
      if (Math.max(ng, nb) >= zone.length * 0.2) kind = ng >= nb ? 'g' : 'b';
    }
    const k = 'rgb'.indexOf(kind);
    const V = k === 0 ? R : k === 1 ? G : k === 2 ? B : new Float32Array(n);
    if (k < 0) for (let i = 0; i < n; i++) V[i] = 0.2126 * R[i] + 0.7152 * G[i] + 0.0722 * B[i];

    // 4) clasificar las celdas de la zona
    const ex = k < 0 ? [] : (ref ? refCells : zone).map((i) => excess(R[i], G[i], B[i], k)).filter((e) => e > 0.12).sort((a, b) => a - b);
    const minEx = Math.max(0.12, 0.4 * percentile(ex, 0.5));
    for (const i of zone) {
      const isChroma = k < 0 || excess(R[i], G[i], B[i], k) >= minEx;
      if (white[i] > 0.25 || (clip[i] > 0.25 && isChroma)) cls[i] = BURNT;
      else if (V[i] < BLACK_LIN && Math.max(R[i], G[i], B[i]) < BLACK_LIN) cls[i] = BLACK;
      else if (!isChroma) cls[i] = Math.max(R[i], G[i], B[i]) < DARK_LIN ? BLACK : OTHER;
      else cls[i] = V[i] < DARK_LIN ? DARK : OK;
    }
    // Las celdas de borde mezclan croma y actor: fuera, que falsean
    const edge = [];
    for (const i of zone) {
      if (cls[i] !== OK) continue;
      const x = i % gw, y = (i / gw) | 0;
      let touch = false;
      for (let dy = -1; dy <= 1 && !touch; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue;
        const c = cls[Y * gw + X];
        if (c === OTHER || c === BLACK) { touch = true; break; }
      }
      if (touch) edge.push(i);
    }
    for (const i of edge) cls[i] = EDGE;

    // 5) suavizado 3×3 solo entre celdas medibles (quita el ruido sin mezclar al actor)
    const S = new Float32Array(n);
    const ok = [];
    for (const i of zone) {
      if (cls[i] !== OK) continue;
      const x = i % gw, y = (i / gw) | 0;
      let s = 0, m = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue;
        const j = Y * gw + X;
        if (cls[j] === OK) { s += V[j]; m++; }
      }
      S[i] = s / m; ok.push(i);
    }

    // 6) valor de referencia
    const sortedV = ok.map((i) => S[i]).sort((a, b) => a - b);
    const median = percentile(sortedV, 0.5);
    let refVal = median, refBurnt = false;
    if (ref) {
      let s = 0, m = 0, c = 0;
      for (const i of refCells) { s += V[i]; m++; if (clip[i] > 0.25 || white[i] > 0.25) c++; }
      refVal = s / m; refBurnt = c > m * 0.25;
    }

    // 7) diferencia con la referencia, en diafragmas aproximados
    const diff = new Float32Array(n);
    const rv = Math.max(refVal, 1e-5);
    for (const i of ok) diff[i] = Math.log2(Math.max(S[i], 1e-5) / rv);

    const count = { ok: ok.length, burnt: 0, dark: 0, black: 0, other: 0, zone: zone.length };
    for (const i of zone) {
      if (cls[i] === BURNT) count.burnt++;
      else if (cls[i] === DARK) count.dark++;
      else if (cls[i] === BLACK) count.black++;
      else if (cls[i] === OTHER || cls[i] === EDGE) count.other++;
    }
    const total = count.ok + count.burnt + count.dark;
    let low = count.dark, high = count.burnt, far = count.dark + count.burnt, nearMedian = 0;
    for (const i of ok) {
      const d = diff[i];
      if (d < -tol) low++; else if (d > tol) high++;
      if (Math.abs(d) > 2 * tol) far++;
      if (Math.abs(Math.log2(Math.max(S[i], 1e-5) / Math.max(median, 1e-5))) <= tol) nearMedian++;
    }
    const pct = (v) => (total ? v / total : 0);
    const sd = ok.map((i) => diff[i]).sort((a, b) => a - b);
    const spread = percentile(sd, 0.98) - percentile(sd, 0.02);

    // 8) veredicto
    let verdict, reason = null;
    const outside = pct(low + high);
    if (!total || total < zone.length * 0.15) {
      verdict = 'unsure';
      reason = count.black > zone.length * 0.4 ? 'dark' : 'little';
    } else if (refBurnt || pct(count.burnt) > 0.25) { verdict = 'unsure'; reason = 'burnt'; }
    else if (refVal < LOW_REF_LIN || pct(count.dark) > 0.5) { verdict = 'unsure'; reason = 'dark'; }
    else if (outside <= 0.03 && pct(count.burnt) <= 0.01) verdict = 'even';
    else if (outside <= 0.20 && pct(far) <= 0.05) verdict = 'almost';
    else verdict = 'uneven';

    return {
      w, h, cs, gw, gh, cls, diff, kind, k, minEx, tol, verdict, reason, spread, refVal, count,
      pLow: pct(low), pHigh: pct(high), pBurnt: pct(count.burnt), pDark: pct(count.dark),
      // El punto tocado es la rareza, no el croma: con otro punto saldría parejo
      badRef: !!ref && verdict !== 'even' && verdict !== 'unsure' && total > 0 && pct(nearMedian) >= 0.95,
      low: verdict === 'unsure' ? null : where(-1),
      high: verdict === 'unsure' ? null : where(1),
    };

    // Dónde falta (-1) o sobra (1) luz, en una rejilla 3×3 sobre la zona marcada
    function where(sign) {
      const side = sign < 0 ? low : high;
      if (pct(side) <= 0.005 || side < 4) return null;
      const xs = quad.map((p) => p[0]), ys = quad.map((p) => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const hit = new Array(9).fill(0), all = new Array(9).fill(0), mags = [];
      for (const i of zone) {
        const c = cls[i];
        if (c !== OK && c !== BURNT && c !== DARK) continue;
        const u = (((i % gw) + 0.5) * cs / w - x0) / (x1 - x0), v = ((((i / gw) | 0) + 0.5) * cs / h - y0) / (y1 - y0);
        const s = Math.min(2, Math.max(0, Math.floor(v * 3))) * 3 + Math.min(2, Math.max(0, Math.floor(u * 3)));
        all[s]++;
        const bad = c === OK ? diff[i] * sign > tol : sign < 0 ? c === DARK : c === BURNT;
        if (bad) { hit[s]++; if (c === OK) mags.push(Math.abs(diff[i])); }
      }
      const cells = [];
      for (let s = 0; s < 9; s++) if (all[s] && (hit[s] / all[s] >= 0.35 || hit[s] >= side * 0.3)) cells.push(s);
      if (!cells.length) cells.push(hit.indexOf(Math.max(...hit)));
      mags.sort((a, b) => a - b);
      // Si hay partes ilegibles (quemadas o a oscuras), la diferencia real es mayor que la medida
      const beyond = pct(sign < 0 ? count.dark : count.burnt) > 0.005;
      return { places: places(cells), amount: percentile(mags, 0.9), beyond };
    }
  }

  /* Agrupa casillas 0..8 (lectura: izquierda→derecha, arriba→abajo) en nombres de sitio:
     'most' · 'corners' · 'top' 'bottom' 'left' 'right' 'sides' · 'tl' 'tc' 'tr' 'ml' 'c' 'mr' 'bl' 'bc' 'br' */
  function places(cells) {
    const s = new Set(cells), has = (...a) => a.every((x) => s.has(x));
    if (s.size >= 7) return ['most'];
    if (s.size === 4 && has(0, 2, 6, 8)) return ['corners'];
    const out = [], used = new Set();
    const take = (name, ...a) => { if (has(...a)) { out.push(name); a.forEach((x) => used.add(x)); } };
    take('top', 0, 1, 2); take('bottom', 6, 7, 8); take('left', 0, 3, 6); take('right', 2, 5, 8);
    if (out.includes('left') && out.includes('right')) {
      out.splice(out.indexOf('left'), 1); out.splice(out.indexOf('right'), 1, 'sides');
    }
    const names = ['tl', 'tc', 'tr', 'ml', 'c', 'mr', 'bl', 'bc', 'br'];
    for (const c of [...s].sort((a, b) => a - b)) if (!used.has(c)) out.push(names[c]);
    return out;
  }

  /* Pinta el mapa en un RGBA del tamaño de la imagen. Parejo = gris; más claro = naranja; más oscuro = azul
     (pareja que se distingue con daltonismo). A más diferencia, más color. Rayas = no se puede medir. */
  const C_LOW = [38, 110, 255], C_HIGH = [255, 145, 20];
  function paint(img, res, out) {
    const { data, width: w, height: h } = img;
    const { cs, gw, gh, cls, diff, tol, k: ch, minEx } = res;
    const D = fillHoles(diff, cls, gw, gh);
    for (let y = 0; y < h; y++) {
      const cy = (y / cs) | 0;
      const fy = Math.min(gh - 1, Math.max(0, (y + 0.5) / cs - 0.5)), y0 = fy | 0, y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, cx = (x / cs) | 0, c = cls[cy * gw + cx];
        if (c === OUT || c === OTHER || c === BLACK ||
          (c === EDGE && excess(LIN[data[i]], LIN[data[i + 1]], LIN[data[i + 2]], ch) < minEx)) { out[i + 3] = 0; continue; }
        const luma = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        let r, g, b;
        if (c === OK || c === EDGE) {
          const fx = Math.min(gw - 1, Math.max(0, (x + 0.5) / cs - 0.5)), x0 = fx | 0, x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
          const a = D[y0 * gw + x0] * (1 - tx) + D[y0 * gw + x1] * tx;
          const e = D[y1 * gw + x0] * (1 - tx) + D[y1 * gw + x1] * tx;
          const d = a * (1 - ty) + e * ty, m = Math.abs(d);
          const col = d < 0 ? C_LOW : C_HIGH;
          const k = m <= tol ? 0 : m <= 2 * tol ? 0.6 : 0.92;
          const base = 70 + luma * 0.5;
          r = base + (col[0] - base) * k; g = base + (col[1] - base) * k; b = base + (col[2] - base) * k;
        } else {
          const stripe = ((x + y) >> 2) & 1;
          const col = c === BURNT ? (stripe ? [255, 255, 255] : [235, 30, 120]) : (stripe ? [0, 0, 0] : C_LOW);
          r = col[0]; g = col[1]; b = col[2];
        }
        out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = 255;
      }
    }
    return out;
  }

  // Da a las celdas no medibles el valor de sus vecinas, para que al interpolar no se cuele un cero
  function fillHoles(diff, cls, gw, gh) {
    const D = Float32Array.from(diff);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      if (cls[i] === OK) continue;
      let s = 0, m = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= gw || Y >= gh || cls[Y * gw + X] !== OK) continue;
        s += diff[Y * gw + X]; m++;
      }
      if (m) D[i] = s / m;
    }
    return D;
  }

  const api = { analyze, paint, places, LIN, CLS: { OUT, OTHER, BURNT, DARK, OK, BLACK, EDGE } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LuzCalc = api;
})(typeof self !== 'undefined' ? self : this);
