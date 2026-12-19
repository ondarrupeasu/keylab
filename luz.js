/* KeyLab · Luz pareja — cámara, zona, mapa y resultado. El cálculo está en luz-calc.js.
   Todo en el móvil: la imagen nunca sale de aquí salvo que el usuario la guarde o comparta. */
'use strict';

const I18N = {
  es: {
    title: 'Luz pareja', 'help.btn': 'Ayuda', close: 'Cerrar',
    'start.lead': '¿Está el croma iluminado parejo?',
    'start.1': 'Encuadra el croma con la cámara trasera.',
    'start.2': 'Arrastra las cuatro esquinas para marcar la zona que vas a usar.',
    'start.3': 'Toca el croma junto al actor: todo se compara con ese punto.',
    'start.cam': 'Abrir cámara', 'start.photo': 'Usar una foto',
    'start.private': 'Todo se calcula en el móvil: no se sube nada a internet.',
    'err.denied': 'La cámara está bloqueada. Da permiso a esta web en los ajustes del navegador y vuelve a intentarlo.',
    'err.cam': 'No se ha podido abrir la cámara. Cierra otras apps que la estén usando, o usa una foto.',
    'err.photo': 'No se ha podido abrir esa foto.', 'err.save': 'No se ha podido guardar la imagen.',
    'leg.low': 'Más oscuro', 'leg.eq': 'Igual', 'leg.high': 'Más claro', 'leg.burnt': 'Quemado', 'leg.dark': 'Sin luz',
    sens: 'Sensibilidad', 'sens.lo': 'Plano abierto', 'sens.hi': 'Plano corto, más exigente', unit: 'diafragmas',
    freeze: 'Congelar', resume: 'Seguir', camera: 'Cámara', photo: 'Foto', save: 'Guardar', 'map.off': 'Ver imagen', 'map.on': 'Ver mapa',
    'ref.clear': '✕ Quitar punto', 'ref.out': 'Toca dentro de la zona marcada', saved: 'Imagen guardada',
    'lock.wb': 'Fijar blanco', 'lock.both': 'Fijar blanco y exposición', 'lock.exp': 'Fijar exposición', 'lock.no': 'Esta cámara no ha dejado fijarlo',
    'corner': 'Esquina de la zona {n}: arrastra o usa las flechas',
    'v.wait': 'Midiendo…', 'v.even': 'Parejo', 'v.almost': 'Casi parejo', 'v.uneven': 'No está parejo', 'v.unsure': 'No se puede medir',
    't.even': 'Toda la zona tiene la misma luz.', 't.low': 'Falta luz {w}{a}.', 't.high': 'Sobra luz {w}{a}.',
    't.spread': 'Diferencia total: ≈ {n} diafragmas.',
    't.badref': 'El punto tocado es distinto del resto del croma: toca otro.',
    't.burnt': 'Hay partes quemadas: baja la luz ahí.', 't.dark': 'Hay partes casi sin luz.',
    't.neutral': 'No veo croma verde ni azul: comparo solo la luminosidad.',
    'r.burnt': 'La imagen está quemada. Baja la luz o encuadra más croma, para que el móvil baje la exposición.',
    'r.dark': 'La imagen está demasiado oscura. Da más luz al croma.',
    'r.little': 'Casi no veo croma en la zona. Mueve las esquinas o toca el croma.',
    and: 'y', a1: 'diafragma', a2: 'diafragmas', over: 'más de', under: 'menos de',
    w: { most: 'en casi toda la zona', corners: 'en las esquinas', top: 'arriba', bottom: 'abajo', left: 'a la izquierda', right: 'a la derecha', sides: 'a los lados',
      tl: 'arriba a la izquierda', tc: 'arriba en el centro', tr: 'arriba a la derecha', ml: 'a la izquierda, a media altura', c: 'en el centro', mr: 'a la derecha, a media altura',
      bl: 'abajo a la izquierda', bc: 'abajo en el centro', br: 'abajo a la derecha' },
    help: [
      ['Cómo se usa', 'Encuadra el croma, marca con las cuatro esquinas la zona que saldrá en plano y toca un punto junto al actor. Si no tocas nada, se compara con la luz más habitual de la zona. Mueve los focos hasta que quede todo gris.'],
      ['Los colores', 'Gris: la misma luz que el punto elegido. Azul: más oscuro, falta luz. Naranja: más claro, sobra luz. Cuanto más fuerte el color, mayor la diferencia. Lo que no es croma (el actor, un pie) se deja como está y no cuenta.'],
      ['La sensibilidad', 'Es la diferencia que se acepta como igual. En un plano corto, sé exigente. En un plano abierto cuesta mucho más igualar, así que pide menos. Lo importante es la luz alrededor del actor: el resto se puede recortar.'],
      ['La exposición del móvil', 'En el iPhone una web no puede fijar la exposición: cambia sola al mover el móvil. Por eso aquí solo se comparan zonas dentro de una misma imagen. No compares el color de un momento con el de otro, ni dos planos distintos.'],
      ['Hasta dónde fiarse', 'Los diafragmas son aproximados: el móvil retoca el contraste y su lente puede oscurecer las esquinas de la imagen. Si una esquina sale oscura, recoloca el móvil: si la mancha se queda en el croma, es la luz; si se mueve con la imagen, es la lente. No sustituye a un fotómetro.'],
      ['Guardar', '«Congelar» para la imagen y puedes seguir cambiando zona, punto y sensibilidad. «Guardar» crea una foto con el mapa y el resultado. Nada se sube a internet.'],
    ],
  },
  eu: {
    title: 'Argi uniformea', 'help.btn': 'Laguntza', close: 'Itxi',
    'start.lead': 'Kroma uniforme argiztatuta dago?',
    'start.1': 'Enkoadratu kroma atzeko kamerarekin.',
    'start.2': 'Arrastatu lau izkinak erabiliko duzun eremua markatzeko.',
    'start.3': 'Ukitu kroma aktorearen ondoan: dena puntu horrekin alderatzen da.',
    'start.cam': 'Ireki kamera', 'start.photo': 'Erabili argazki bat',
    'start.private': 'Dena mugikorrean kalkulatzen da: ez da ezer internetera igotzen.',
    'err.denied': 'Kamera blokeatuta dago. Eman baimena webgune honi nabigatzailearen ezarpenetan eta saiatu berriro.',
    'err.cam': 'Ezin izan da kamera ireki. Itxi kamera erabiltzen ari diren beste aplikazioak, edo erabili argazki bat.',
    'err.photo': 'Ezin izan da argazki hori ireki.', 'err.save': 'Ezin izan da irudia gorde.',
    'leg.low': 'Ilunagoa', 'leg.eq': 'Berdina', 'leg.high': 'Argiagoa', 'leg.burnt': 'Erreta', 'leg.dark': 'Argirik gabe',
    sens: 'Sentikortasuna', 'sens.lo': 'Plano irekia', 'sens.hi': 'Plano itxia, zorrotzago', unit: 'diafragma',
    freeze: 'Izoztu', resume: 'Jarraitu', camera: 'Kamera', photo: 'Argazkia', save: 'Gorde', 'map.off': 'Ikusi irudia', 'map.on': 'Ikusi mapa',
    'ref.clear': '✕ Kendu puntua', 'ref.out': 'Ukitu markatutako eremuaren barruan', saved: 'Irudia gorde da',
    'lock.wb': 'Finkatu zuria', 'lock.both': 'Finkatu zuria eta esposizioa', 'lock.exp': 'Finkatu esposizioa', 'lock.no': 'Kamera honek ez du finkatzen utzi',
    'corner': 'Eremuaren {n}. izkina: arrastatu edo erabili geziak',
    'v.wait': 'Neurtzen…', 'v.even': 'Uniformea', 'v.almost': 'Ia uniformea', 'v.uneven': 'Ez da uniformea', 'v.unsure': 'Ezin da neurtu',
    't.even': 'Eremu osoak argi bera du.', 't.low': 'Argia falta da {w}{a}.', 't.high': 'Argia soberan dago {w}{a}.',
    't.spread': 'Guztizko aldea: ≈ {n} diafragma.',
    't.badref': 'Ukitutako puntua kromaren gainerakoa ez bezalakoa da: ukitu beste bat.',
    't.burnt': 'Erretako zatiak daude: jaitsi argia hor.', 't.dark': 'Ia argirik gabeko zatiak daude.',
    't.neutral': 'Ez dut kroma berderik edo urdinik ikusten: argitasuna bakarrik alderatzen dut.',
    'r.burnt': 'Irudia erreta dago. Jaitsi argia, edo enkoadratu kroma gehiago mugikorrak esposizioa jaits dezan.',
    'r.dark': 'Irudia ilunegi dago. Eman argi gehiago kromari.',
    'r.little': 'Ia ez dut kromarik ikusten eremuan. Mugitu izkinak edo ukitu kroma.',
    and: 'eta', a1: 'diafragma', a2: 'diafragma', over: 'gehiago:', under: 'gutxiago:',
    w: { most: 'ia eremu osoan', corners: 'izkinetan', top: 'goian', bottom: 'behean', left: 'ezkerrean', right: 'eskuinean', sides: 'alboetan',
      tl: 'goian ezkerrean', tc: 'goian erdian', tr: 'goian eskuinean', ml: 'ezkerrean, erdiko altueran', c: 'erdian', mr: 'eskuinean, erdiko altueran',
      bl: 'behean ezkerrean', bc: 'behean erdian', br: 'behean eskuinean' },
    help: [
      ['Nola erabili', 'Enkoadratu kroma, markatu lau izkinekin planoan aterako den eremua eta ukitu puntu bat aktorearen ondoan. Ezer ukitzen ez baduzu, eremuko argirik ohikoenarekin alderatzen da. Mugitu fokuak dena gris geratu arte.'],
      ['Koloreak', 'Grisa: aukeratutako puntuaren argi bera. Urdina: ilunagoa, argia falta da. Laranja: argiagoa, argia soberan dago. Zenbat eta kolore biziagoa, orduan eta alde handiagoa. Kroma ez dena (aktorea, tripode bat) bere horretan uzten da eta ez da kontuan hartzen.'],
      ['Sentikortasuna', 'Berdintzat hartzen den aldea da. Plano itxian, izan zorrotza. Plano irekian askoz zailagoa da berdintzea, beraz eskatu gutxiago. Garrantzitsuena aktorearen inguruko argia da: gainerakoa moztu daiteke.'],
      ['Mugikorraren esposizioa', 'iPhonean webgune batek ezin du esposizioa finkatu: berez aldatzen da mugikorra mugitzean. Horregatik, hemen irudi bakar baten barruko eremuak baino ez dira alderatzen. Ez alderatu une bateko kolorea beste batekoarekin, ezta bi plano desberdin ere.'],
      ['Noraino fidatu', 'Diafragmak gutxi gorabeherakoak dira: mugikorrak kontrastea ukitzen du eta lenteak irudiaren izkinak ilundu ditzake. Izkina bat ilun ateratzen bada, mugitu mugikorra: orbana kroman geratzen bada, argia da; irudiarekin batera mugitzen bada, lentea. Ez du fotometroa ordezkatzen.'],
      ['Gorde', '«Izoztu» sakatuta irudia gelditzen da, eta eremua, puntua eta sentikortasuna aldatzen jarrai dezakezu. «Gorde» sakatuta, mapa eta emaitza dituen argazki bat sortzen da. Ez da ezer internetera igotzen.'],
    ],
  },
  en: {
    title: 'Even light', 'help.btn': 'Help', close: 'Close',
    'start.lead': 'Is the chroma screen evenly lit?',
    'start.1': 'Frame the screen with the rear camera.',
    'start.2': 'Drag the four corners to mark the area you will use.',
    'start.3': 'Tap the screen next to the actor: everything is compared with that point.',
    'start.cam': 'Open camera', 'start.photo': 'Use a photo',
    'start.private': 'Everything is worked out on your phone: nothing is uploaded.',
    'err.denied': 'The camera is blocked. Allow it for this site in your browser settings and try again.',
    'err.cam': 'The camera could not be opened. Close other apps that are using it, or use a photo.',
    'err.photo': 'That photo could not be opened.', 'err.save': 'The image could not be saved.',
    'leg.low': 'Darker', 'leg.eq': 'Same', 'leg.high': 'Brighter', 'leg.burnt': 'Clipped', 'leg.dark': 'No light',
    sens: 'Sensitivity', 'sens.lo': 'Wide shot', 'sens.hi': 'Close shot, stricter', unit: 'stops',
    freeze: 'Freeze', resume: 'Resume', camera: 'Camera', photo: 'Photo', save: 'Save', 'map.off': 'Show image', 'map.on': 'Show map',
    'ref.clear': '✕ Clear point', 'ref.out': 'Tap inside the marked area', saved: 'Image saved',
    'lock.wb': 'Lock white', 'lock.both': 'Lock white and exposure', 'lock.exp': 'Lock exposure', 'lock.no': 'This camera did not allow it',
    'corner': 'Area corner {n}: drag it or use the arrow keys',
    'v.wait': 'Measuring…', 'v.even': 'Even', 'v.almost': 'Almost even', 'v.uneven': 'Not even', 'v.unsure': 'Can’t measure',
    't.even': 'The whole area has the same light.', 't.low': 'Too little light {w}{a}.', 't.high': 'Too much light {w}{a}.',
    't.spread': 'Total difference: ≈ {n} stops.',
    't.badref': 'The point you tapped differs from the rest of the screen: tap another one.',
    't.burnt': 'Some parts are clipped: lower the light there.', 't.dark': 'Some parts have almost no light.',
    't.neutral': 'I see no green or blue screen: comparing brightness only.',
    'r.burnt': 'The image is clipped. Lower the light, or frame more of the screen so the phone lowers its exposure.',
    'r.dark': 'The image is too dark. Put more light on the screen.',
    'r.little': 'I can barely see any screen in the area. Move the corners or tap the screen.',
    and: 'and', a1: 'stop', a2: 'stops', over: 'over', under: 'under',
    w: { most: 'across most of the area', corners: 'in the corners', top: 'at the top', bottom: 'at the bottom', left: 'on the left', right: 'on the right', sides: 'on both sides',
      tl: 'at the top left', tc: 'at the top centre', tr: 'at the top right', ml: 'at the middle left', c: 'in the centre', mr: 'at the middle right',
      bl: 'at the bottom left', bc: 'at the bottom centre', br: 'at the bottom right' },
    help: [
      ['How to use it', 'Frame the screen, use the four corners to mark the area that will be in shot, and tap a point next to the actor. If you tap nothing, the most common light level in the area is used. Move the lamps until everything turns grey.'],
      ['The colours', 'Grey: same light as the chosen point. Blue: darker, needs light. Orange: brighter, too much light. The stronger the colour, the bigger the difference. Anything that is not screen (the actor, a stand) is left as it is and does not count.'],
      ['Sensitivity', 'This is how much difference still counts as the same. Be strict on a close shot. A wide shot is much harder to even out, so ask for less. What matters is the light around the actor: the rest can be masked out.'],
      ['Phone exposure', 'On iPhone a web page cannot lock the exposure: it changes by itself as you move the phone. That is why only areas within one single image are compared here. Do not compare colours between two moments or two different framings.'],
      ['How far to trust it', 'Stops are approximate: the phone adjusts contrast and its lens may darken the corners of the image. If a corner looks dark, reposition the phone: if the patch stays on the screen, it is the light; if it moves with the image, it is the lens. It does not replace a light meter.'],
      ['Saving', '“Freeze” stops the image and you can still change the area, point and sensitivity. “Save” creates a picture with the map and the result. Nothing is uploaded.'],
    ],
  },
};

const $ = (id) => document.getElementById(id);
let lang = localStorage.getItem('keylab.lang');
if (!I18N[lang]) lang = 'es';
const t = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace(`{${a}}`, b), I18N[lang][k] ?? k);

/* ---- Estado ---- */
const INSET = 0.1;
const freshQuad = () => [[INSET, INSET], [1 - INSET, INSET], [1 - INSET, 1 - INSET], [INSET, 1 - INSET]];
const state = { mode: 'idle', quad: freshQuad(), ref: null, tol: 0.25, map: true, result: null };
const cam = $('cam'), view = $('view'), vctx = view.getContext('2d');
const work = document.createElement('canvas'), wctx = work.getContext('2d', { willReadFrequently: true });
const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
const still = document.createElement('canvas');   // fotograma congelado o foto
let stream = null, openToken = 0, layerData = null;

/* ---- Medir y pintar un fotograma ---- */
const fit = (w, h, max) => { const k = Math.min(1, max / Math.max(w, h)); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]; };
const setSize = (c, w, h) => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return true; } return false; };

function process() {
  const live = state.mode === 'live';
  const src = live ? cam : still;
  const sw = live ? cam.videoWidth : still.width, sh = live ? cam.videoHeight : still.height;
  if (!sw || !sh) return;
  if (setSize(view, ...fit(sw, sh, 1280))) layout();
  const [ww, wh] = fit(sw, sh, 480);
  if (setSize(work, ww, wh) || !layerData) { setSize(layer, ww, wh); layerData = lctx.createImageData(ww, wh); }
  wctx.drawImage(src, 0, 0, ww, wh);
  const img = wctx.getImageData(0, 0, ww, wh);
  state.result = LuzCalc.analyze(img, { quad: state.quad, ref: state.ref, tol: state.tol });
  drawInto(vctx, src, view.width, view.height, img);
}

function drawInto(ctx, src, w, h, img) {
  ctx.drawImage(src, 0, 0, w, h);
  if (!state.map) return;
  // Fuera de la zona, atenuado
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, w, h); quadPath(ctx, w, h);
  ctx.fillStyle = 'rgba(6,7,8,.5)'; ctx.fill('evenodd');
  ctx.beginPath(); quadPath(ctx, w, h); ctx.clip();
  if (img) { LuzCalc.paint(img, state.result, layerData.data); lctx.putImageData(layerData, 0, 0); }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(layer, 0, 0, w, h);
  ctx.restore();
}
function quadPath(ctx, w, h) {
  state.quad.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h)));
  ctx.closePath();
}

let lastRun = 0;
function loop(now) {
  if (state.mode !== 'live') return;
  if (now - lastRun >= 80 && cam.readyState >= 2) { lastRun = now; process(); tickVerdict(now); }
  requestAnimationFrame(loop);
}
// Al cambiar zona, punto o ajuste con la imagen parada hay que recalcular (una vez por cuadro)
let queued = false;
function refresh() {
  placeMarks();
  if (state.mode === 'live' || state.mode === 'idle' || queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; if (state.mode !== 'live' && state.mode !== 'idle') { process(); showVerdict(); } });
}

/* ---- Resultado en lenguaje llano ---- */
const num = (n) => n.toFixed(n < 0.1 ? 2 : 1).replace('.', lang === 'en' ? '.' : ',');
function amount(side) {
  const steps = [[0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.75, '¾'], [1, '1'], [1.5, '1½'], [2, '2']];
  const a = side.amount;
  if (!a) return '';
  if (a < 0.2) return ` (${t('under')} ¼ ${t('a1')})`;
  const last = a > 2.25, best = last ? steps[6] : steps.reduce((p, s) => (Math.abs(s[0] - a) < Math.abs(p[0] - a) ? s : p));
  return ` (${last || side.beyond ? t('over') : '≈'} ${best[1]} ${t(best[0] > 1 ? 'a2' : 'a1')})`;
}
function sideText(key, side) {
  const w = side.places.slice(0, 3).map((p) => I18N[lang].w[p]);
  const list = w.length > 1 ? `${w.slice(0, -1).join(', ')} ${t('and')} ${w.at(-1)}` : w[0];
  return t(key, { w: list, a: amount(side) });
}
function verdictOf(r) {
  if (!r) return { v: 'wait', title: t('v.wait'), text: '' };
  const L = [];
  if (r.verdict === 'unsure') L.push(t('r.' + r.reason));
  else {
    if (r.badRef) L.push(t('t.badref'));
    else {
      if (r.verdict === 'even') L.push(t('t.even'));
      else { if (r.low) L.push(sideText('t.low', r.low)); if (r.high) L.push(sideText('t.high', r.high)); }
      if (r.pBurnt > 0.005) L.push(t('t.burnt'));
      if (r.pDark > 0.005) L.push(t('t.dark'));
    }
    if (r.kind === 'n') L.push(t('t.neutral'));
    L.push(t('t.spread', { n: num(r.spread) }));
  }
  return { v: r.verdict, title: t('v.' + r.verdict), text: L.join('\n') };
}
const MARK = { even: '✓', almost: '≈', uneven: '✕', unsure: '?', wait: '…' };
function showVerdict() {
  const r = state.result, o = verdictOf(r);
  $('verdict').dataset.v = o.v; $('vMark').textContent = MARK[o.v];
  $('vTitle').textContent = o.title; $('vText').textContent = o.text;
  $('legBurnt').hidden = !(r && r.pBurnt > 0.005);
  $('legDark').hidden = !(r && r.pDark > 0.005);
}
// En directo el texto solo cambia si el resultado aguanta dos lecturas: sin parpadeos
let pendingKey = '', lastTick = 0;
function tickVerdict(now) {
  if (now - lastTick < 300) return;
  lastTick = now;
  const r = state.result, key = [r.verdict, r.reason, r.low?.places, r.high?.places].join('|');
  if (key === pendingKey) showVerdict();
  pendingKey = key;
}

/* ---- Cámara ---- */
const VIRTUAL = /obs|virtual|snap camera|manycam|droidcam|epoccam|\bndi\b/i;
const FRONT = /front|frontal|face|selfie|delantera|aurreko/i;
function lensType(label) {
  const l = label.toLowerCase();
  if (/dual|triple|doble/.test(l)) return 'multi';
  if (/ultra|0[.,]5/.test(l)) return 'uw';
  if (/tele/.test(l)) return 'tele';
  return /back|rear|trasera|posterior|atzeko/.test(l) ? 'wide' : '?';
}
const LENS_NAME = { uw: '0,5×', wide: '1×', tele: 'Tele' };
let lenses = [];

function stopCamera() {
  openToken++;
  if (stream) stream.getTracks().forEach((x) => { x.onended = null; x.stop(); });
  stream = null;
}
async function openStream(video) {
  stopCamera();
  const token = openToken;
  const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1920 }, height: { ideal: 1080 }, ...video } });
  if (token !== openToken) { s.getTracks().forEach((x) => x.stop()); return false; }   // se pidió otra cosa mientras
  stream = s; cam.srcObject = s;
  s.getVideoTracks()[0].onended = () => { if (state.mode === 'live') { stopCamera(); toStart('err.cam'); } };
  await cam.play().catch(() => {});
  return token === openToken;
}
async function startCamera() {
  $('startErr').hidden = true; $('btnStart').disabled = true;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('sin cámara');
    if (!await openStream({ facingMode: { ideal: 'environment' } })) return;
    await findLenses();
    if (!stream) return;
    state.mode = 'live'; state.result = null; pendingKey = '';
    enter(); showVerdict(); requestAnimationFrame(loop);
  } catch (e) {
    stopCamera(); toStart(e.name === 'NotAllowedError' ? 'err.denied' : 'err.cam');
  } finally { $('btnStart').disabled = false; }
}
async function findLenses() {
  const all = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput' && !FRONT.test(d.label) && !VIRTUAL.test(d.label));
  const typed = all.map((d) => ({ id: d.deviceId, type: lensType(d.label) }));
  lenses = ['uw', 'wide', 'tele'].map((ty) => typed.find((d) => d.type === ty)).filter(Boolean);
  // Las cámaras «dobles» cambian de lente solas a media medida: mejor la lente normal, fija
  const cur = stream?.getVideoTracks()[0], wide = lenses.find((l) => l.type === 'wide');
  if (cur && wide && lensType(cur.label) === 'multi') await useLens(wide.id);
  drawLenses(); setupLock();
}
async function useLens(id) {
  try { return await openStream({ deviceId: { exact: id } }); }
  catch { return openStream({ facingMode: { ideal: 'environment' } }); }
}
function drawLenses() {
  const box = $('lenses'), cur = stream?.getVideoTracks()[0].getSettings().deviceId;
  box.replaceChildren();
  if (lenses.length < 2) return;
  for (const l of lenses) {
    const b = document.createElement('button');
    b.className = 'chip' + (l.id === cur ? ' on' : ''); b.textContent = lang === 'en' ? LENS_NAME[l.type].replace(',', '.') : LENS_NAME[l.type];
    b.onclick = async () => {
      if (state.mode !== 'live') return;
      try { if (await useLens(l.id)) { drawLenses(); setupLock(); } } catch { stopCamera(); toStart('err.cam'); }
    };
    box.append(b);
  }
}

/* Fijar blanco / exposición: solo si ESTE navegador lo ofrece de verdad, y comprobando que ha hecho caso.
   (Safari de iPhone ofrece whiteBalanceMode, pero no la exposición.) */
const LOCKS = ['whiteBalanceMode', 'exposureMode'];
let lockable = [], locked = false;
function setupLock() {
  const caps = stream?.getVideoTracks()[0].getCapabilities?.() || {};
  lockable = LOCKS.filter((m) => Array.isArray(caps[m]) && caps[m].includes('manual') && caps[m].includes('continuous'));
  locked = false; drawLock();
}
function drawLock() {
  const b = $('btnLock');
  b.hidden = !lockable.length || state.mode !== 'live';
  b.textContent = t(lockable.length === 2 ? 'lock.both' : lockable[0] === 'exposureMode' ? 'lock.exp' : 'lock.wb');
  b.classList.toggle('on', locked); b.setAttribute('aria-pressed', locked);
}
async function toggleLock() {
  const track = stream?.getVideoTracks()[0];
  if (!track) return;
  const want = locked ? 'continuous' : 'manual', done = [];
  for (const m of lockable) {
    try {
      await track.applyConstraints({ advanced: [{ [m]: want }] });
      if (track.getSettings()[m] === want) done.push(m);
    } catch { /* no lo admite: se quita abajo */ }
  }
  if (track !== stream?.getVideoTracks()[0]) return;
  if (want === 'manual' && done.length < lockable.length) { lockable = done; toast(t('lock.no')); }
  locked = want === 'manual' && done.length > 0;
  drawLock();
}

/* ---- Pantallas ---- */
function enter() {
  $('start').hidden = true; $('frame').hidden = $('panel').hidden = $('chips').hidden = false;
  $('lenses').hidden = state.mode !== 'live';
  drawLock(); labels(); layout();
}
function toStart(err) {
  state.mode = 'idle';
  $('start').hidden = false; $('frame').hidden = $('panel').hidden = $('chips').hidden = true;
  $('startErr').hidden = !err; $('startErr').dataset.k = err || ''; $('startErr').textContent = err ? t(err) : '';
}
function freeze() {
  if (state.mode !== 'live' || !cam.videoWidth) return;
  still.width = cam.videoWidth; still.height = cam.videoHeight;
  still.getContext('2d').drawImage(cam, 0, 0);
  state.mode = 'frozen'; enter(); process(); showVerdict();
}
function resume() {
  if (stream && state.mode === 'frozen') { state.mode = 'live'; enter(); requestAnimationFrame(loop); } else startCamera();
}
async function openPhoto(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { state.mode === 'idle' ? toStart('err.photo') : toast(t('err.photo')); return; }
  stopCamera();
  const [w, h] = fit(bmp.width, bmp.height, 1920);
  still.width = w; still.height = h; still.getContext('2d').drawImage(bmp, 0, 0, w, h); bmp.close();
  state.mode = 'photo'; state.ref = null; state.quad = freshQuad();
  enter(); process(); showVerdict();
}
function labels() {
  $('btnFreeze').textContent = t(state.mode === 'live' ? 'freeze' : state.mode === 'photo' ? 'camera' : 'resume');
  $('btnMap').textContent = t(state.map ? 'map.off' : 'map.on');
  $('btnAuto').hidden = !state.ref;
  $('sensOut').textContent = `± ${state.tol.toFixed(2).replace('.', lang === 'en' ? '.' : ',')} ${t('unit')}`;
  $('sens').style.setProperty('--p', (100 * $('sens').value) / $('sens').max + '%');
}
function applyLang() {
  document.documentElement.lang = lang;
  document.title = `KeyLab — ${t('title')}`;
  document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.i18nAria)));
  document.querySelectorAll('.corner').forEach((e, i) => e.setAttribute('aria-label', t('corner', { n: i + 1 })));
  document.querySelectorAll('.lang').forEach((b) => b.classList.toggle('on', b.dataset.lang === lang));
  $('helpBody').replaceChildren(...I18N[lang].help.flatMap(([a, b]) => {
    const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = a; p.textContent = b; return [h, p];
  }));
  if ($('startErr').dataset.k) $('startErr').textContent = t($('startErr').dataset.k);
  labels(); drawLenses(); drawLock(); showVerdict();
}
let toastTimer;
function toast(msg) { $('toast').textContent = msg; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600); }

/* ---- Zona y punto de referencia ---- */
function layout() {
  const s = $('stage').getBoundingClientRect();
  if (!view.width || !s.width) return;
  const k = Math.min(s.width / view.width, s.height / view.height);
  $('frame').style.width = Math.floor(view.width * k) + 'px'; $('frame').style.height = Math.floor(view.height * k) + 'px';
  placeMarks();
}
function placeMarks() {
  $('zonePoly').setAttribute('points', state.quad.map((p) => p.join(',')).join(' '));
  document.querySelectorAll('.corner').forEach((e, i) => { e.style.left = state.quad[i][0] * 100 + '%'; e.style.top = state.quad[i][1] * 100 + '%'; });
  $('refMark').hidden = !state.ref;
  if (state.ref) { $('refMark').style.left = state.ref[0] * 100 + '%'; $('refMark').style.top = state.ref[1] * 100 + '%'; }
  $('btnAuto').hidden = !state.ref;
}
// La zona tiene que seguir siendo un cuadrilátero convexo y con un tamaño razonable
function validQuad(q) {
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4];
    if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < 0.008) return false;
  }
  return true;
}
const inZone = (x, y) => state.quad.every((a, i) => { const b = state.quad[(i + 1) % 4]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0; });
const clamp = (v) => Math.min(1, Math.max(0, v));
function moveCorner(i, x, y) {
  const q = state.quad.map((p, j) => (j === i ? [clamp(x), clamp(y)] : p));
  if (!validQuad(q)) return;
  state.quad = q;
  if (state.ref && !inZone(...state.ref)) state.ref = null;
  refresh();
}
const at = (e) => { const r = $('frame').getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
document.querySelectorAll('.corner').forEach((el, i) => {
  let off = null;
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); el.setPointerCapture(e.pointerId);
    const [x, y] = at(e); off = [state.quad[i][0] - x, state.quad[i][1] - y];
  });
  el.addEventListener('pointermove', (e) => { if (off) { const [x, y] = at(e); moveCorner(i, x + off[0], y + off[1]); } });
  for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, () => { off = null; });
  el.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }[e.key];
    if (d) { e.preventDefault(); moveCorner(i, state.quad[i][0] + d[0], state.quad[i][1] + d[1]); }
  });
});
let down = null;
view.addEventListener('pointerdown', (e) => { down = e.isPrimary ? [e.clientX, e.clientY] : null; });
view.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) return;
  down = null;
  const p = at(e);
  if (!inZone(...p)) return toast(t('ref.out'));
  state.ref = p; refresh();
});

/* ---- Guardar ---- */
async function save() {
  if (state.mode === 'live') freeze();   // lo que se guarda es lo que se ve
  if (!state.result) return;
  const [w, h] = fit(still.width, still.height, 1920), u = Math.max(w, h * 0.9) / 100;
  const o = verdictOf(state.result), c = document.createElement('canvas'), ctx = c.getContext('2d');
  const font = (px, wt = 500) => `${wt} ${Math.round(px)}px system-ui, -apple-system, sans-serif`;
  const pad = 3 * u, fs = 2.3 * u;
  ctx.font = font(fs);
  const lines = o.text.split('\n').flatMap((l) => wrap(ctx, l, w - 2 * pad));
  c.width = w; c.height = Math.round(h + pad * 2 + 4.4 * u + lines.length * fs * 1.4 + 9 * u);
  ctx.fillStyle = '#16171c'; ctx.fillRect(0, 0, c.width, c.height);
  drawInto(ctx, still, w, h, null);
  ctx.beginPath(); quadPath(ctx, w, h); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.3 * u; ctx.stroke();
  if (state.ref) { ctx.beginPath(); ctx.arc(state.ref[0] * w, state.ref[1] * h, 1.6 * u, 0, 7); ctx.stroke(); }
  let y = h + pad + 3.4 * u;
  ctx.fillStyle = { even: '#3fb950', almost: '#d9a441', uneven: '#ff5a4d' }[o.v] || '#f2f2f4';
  ctx.font = font(4 * u, 750); ctx.fillText(o.title, pad, y); y += 1 * u;
  ctx.fillStyle = '#f2f2f4'; ctx.font = font(fs);
  for (const l of lines) { y += fs * 1.4; ctx.fillText(l, pad, y); }
  y += 4 * u; let x = pad; ctx.font = font(2 * u);
  for (const [col, k] of [['#266eff', 'leg.low'], ['#8b8d93', 'leg.eq'], ['#ff9114', 'leg.high']]) {
    ctx.fillStyle = col; ctx.fillRect(x, y - 1.7 * u, 2 * u, 2 * u); x += 2.8 * u;
    ctx.fillStyle = '#c3c3ca'; ctx.fillText(t(k), x, y); x += ctx.measureText(t(k)).width + 3 * u;
  }
  y += 3.4 * u; ctx.fillStyle = '#8a8a92';
  const when = new Date().toLocaleString(lang, { dateStyle: 'short', timeStyle: 'short' });
  ctx.fillText(`KeyLab · ${t('title')} · ${when} · ${$('sensOut').textContent}`, pad, y, w - 2 * pad);

  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
  if (!blob) return toast(t('err.save'));
  const stamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
  const file = new File([blob], `keylab-${stamp}.jpg`, { type: 'image/jpeg' });
  // En el móvil, la hoja de compartir trae «Guardar imagen» (a Fotos); en el ordenador, descarga normal
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  toast(t('saved'));
}
function wrap(ctx, text, max) {
  const out = []; let line = '';
  for (const w of text.split(' ')) {
    const next = line ? line + ' ' + w : w;
    if (line && ctx.measureText(next).width > max) { out.push(line); line = w; } else line = next;
  }
  return out.concat(line);
}

/* ---- Botones ---- */
$('btnStart').onclick = startCamera;
$('btnStartPhoto').onclick = $('btnPhoto').onclick = () => $('file').click();
$('file').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) openPhoto(f); };
$('btnFreeze').onclick = () => (state.mode === 'live' ? freeze() : resume());
$('btnMap').onclick = () => { state.map = !state.map; labels(); refresh(); };
$('btnSave').onclick = async () => { $('btnSave').disabled = true; try { await save(); } catch { toast(t('err.save')); } finally { $('btnSave').disabled = false; } };
$('btnAuto').onclick = () => { state.ref = null; refresh(); };
$('btnLock').onclick = toggleLock;
$('sens').oninput = (e) => { state.tol = +(0.7 - 0.05 * e.target.value).toFixed(2); labels(); refresh(); };
const help = (on) => { $('help').hidden = !on; (on ? $('helpClose') : $('btnHelp')).focus(); };
$('btnHelp').onclick = () => help(true);
$('helpClose').onclick = $('helpBack').onclick = () => help(false);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('help').hidden) help(false); });
document.querySelectorAll('.lang').forEach((b) => { b.onclick = () => { lang = b.dataset.lang; localStorage.setItem('keylab.lang', lang); applyLang(); }; });
new ResizeObserver(layout).observe($('stage'));

// Al salir de la página se apaga la cámara; al volver, se reabre si estaba en directo
let wasLive = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { wasLive = state.mode === 'live'; stopCamera(); } else if (wasLive && state.mode === 'live') startCamera();
});

applyLang();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
