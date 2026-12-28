// Menú, música y link de invitación. Las canciones y fondos se cambian en config.js.
(async () => {
const $ = id => document.getElementById(id), C = window.CONFIG, q = new URLSearchParams(location.search);
let grab = null, cal = 1, tAv; const aviso = (t, ms = 5000) => { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(tAv); tAv = setTimeout(() => $('aviso').hidden = true, ms); };
const hexOk = h => /^#[0-9a-f]{6}$/i.test(h), num = (v, a, b, d) => { v = parseFloat(v); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };

// ---------- estado: lo del link manda; si no, config.js
const I = C.inicio, pers = (s, d) => { const a = (s || '').split('-'); return a.length >= 5 && a.slice(0, 4).every(h => hexOk('#' + h)) ? [...a.slice(0, 4).map(h => '#' + h), ...[4, 5, 6].map(i => +a[i] ? 1 : 0)] : [...d]; };
const E = {cancion: null, fondo: null, estilo: q.get('v') || I.estilo, elefante: q.has('e') ? q.get('e') === '1' : I.elefante, titulo: q.get('t') ?? I.titulo, detalle: q.get('d') ?? I.detalle, p1: pers(q.get('p1'), I.p1), p2: pers(q.get('p2'), I.p2), bpm: 84, paso: 2, fase: 0};
const canciones = [...C.canciones], fondos = [...C.fondos];

try { await Promise.race([document.fonts.load('700 40px Letra'), new Promise(r => setTimeout(r, 2500))]); } catch {}
// dos animaciones, cada una en su lienzo; la canción es la misma y no se corta al cambiar
let esc, anim; const hechas = {}, nada = () => {};
function escena(a) {
  if (hechas[a.id]) return hechas[a.id]; const cv = document.createElement('canvas'); cv.className = 'cv'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Dos personas hechas de letras caminan despacio, viviendo la música. ' + a.nombre); $('marco').prepend(cv);
  let e; try { e = (a.escena === 2 ? crearEscena2 : crearEscena)(cv); } catch (x) { console.error(x); }
  if (!e) { aviso('Este navegador no puede dibujar la escena (necesita WebGL 2). Prueba con Chrome o Safari actualizado.', 1e9); e = {recorrido: nada, paisaje: nada, tam: nada, personas: nada, texto: nada, fondo: nada, pinta: nada}; } // la música sigue
  const im = new Image(); im.onload = () => (e.recorrido || e.paisaje)(im); im.src = a.paisaje; e.cv = cv; return hechas[a.id] = e;
}
function ponAnim(a) {
  if (grab || !$('rec').hidden) return aviso('Primero termina con el video.'); if (a.pagina) return location.assign(a.pagina); anim = a; esc = escena(a); for (const h of Object.values(hechas)) h.cv.classList.toggle('ve', h === esc); cal = 1; ponFondo(E.fondo);
}
const otra = d => { const l = C.animaciones; ponAnim(l[(l.indexOf(anim) + d + l.length) % l.length]); };

// ---------- música
let ctx, sal, dest, audio, yt, ytListo, sonando = false, anc = {t: 0, b: 0}, sig = 0, ruido, curva; const libre = performance.now();
const RITMOS = [ // bajos propios, notas MIDI por tum; bat: palmada en los tums 2 y 4
  {l: [33, 36, 38, 36, 33, 31, 28, 31, 33, 36, 38, 40, 38, 36, 31, 28], sw: 1},
  {l: [28, 28, 31, 33, 28, 28, 35, 33, 24, 24, 28, 31, 26, 26, 30, 33], sw: 0},
  {l: [31, 34, 36, 37, 36, 34, 31, 29, 27, 31, 34, 31, 29, 33, 36, 33], sw: 1}];
function motor() {
  if (ctx) return; ctx = new (window.AudioContext || window.webkitAudioContext)(); sal = ctx.createDynamicsCompressor(); sal.connect(ctx.destination); dest = ctx.createMediaStreamDestination(); sal.connect(dest);
  ruido = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  curva = new Float32Array(1024).map((_, i) => Math.tanh((i / 512 - 1) * 3.4));
}
const gan = (t, v, dur, a = .004) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); g.connect(grupo); return g; };
let grupo;
const shh = (t, v, dur, tipo, fr) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = ruido; f.type = tipo; f.frequency.value = fr; s.connect(f).connect(gan(t, v, dur, .001)); s.start(t); s.stop(t + dur); };
function bajo(n, t, d, v) { const f = 440 * 2 ** ((n - 69) / 12), lp = ctx.createBiquadFilter(), w = ctx.createWaveShaper(), p = ctx.createGain(); w.curve = curva; lp.frequency.setValueAtTime(1500, t); lp.frequency.exponentialRampToValueAtTime(320, t + d); p.gain.value = .5; p.connect(w).connect(lp).connect(gan(t, v, d));
  for (const [ty, k] of [['sawtooth', 1], ['square', 1.004], ['sine', .5]]) { const o = ctx.createOscillator(); o.type = ty; o.frequency.value = f * k; o.connect(p); o.start(t); o.stop(t + d); } }
function tum(b, t) { const R = RITMOS[E.cancion.ritmo] || RITMOS[0], s = 60 / E.bpm, n = R.l[b % R.l.length], o = ctx.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(46, t + .11); o.connect(gan(t, b % 2 ? .55 : .95, .32, .002)); o.start(t); o.stop(t + .33);
  bajo(n, t, s * .85, .38); if (R.sw) bajo(n, t + s * 2 / 3, s * .3, .2); if (b % 2) shh(t, .5, .16, 'bandpass', 1900); shh(t, .12, .05, 'highpass', 7500); shh(t + s * (R.sw ? 2 / 3 : .5), .08, .05, 'highpass', 7500); }
setInterval(() => { if (!sonando || !E.cancion || E.cancion.ritmo == null) return; const s = 60 / E.bpm; while (anc.t + (sig - anc.b) * s < ctx.currentTime + .15) { const t = anc.t + (sig - anc.b) * s; if (t > ctx.currentTime - .05) tum(sig, Math.max(t, ctx.currentTime)); sig++; } }, 25);
let ytT = 0, ytP = 0; // YouTube da el tiempo a saltos: se suaviza
function seg() { // segundos dentro de la canción
  if (E.cancion.youtube && yt?.getCurrentTime && sonando) { const a = yt.getCurrentTime() || 0, n = performance.now() / 1000; let p = ytT + n - ytP; if (Math.abs(p - a) > .25) p = a; else p += (a - p) * .03; ytT = p; ytP = n; return p; }
  if (E.cancion.url && sonando) return audio.currentTime - (ctx.outputLatency || 0);
  return (performance.now() - libre) / 1000;
}
const tums = () => E.cancion.ritmo != null && sonando ? anc.b + (ctx.currentTime - (ctx.outputLatency || 0) - anc.t) * E.bpm / 60 : seg() * E.bpm / 60 + E.fase;
let primera = true; // la primera vez que suena, todo se arma desde cero
function boton() { if (sonando && primera) { primera = false; tF = performance.now(); $('pista').hidden = true; } $('play').textContent = sonando ? 'Pausar' : 'Poner música'; }
function cargaYT() { return ytListo ||= new Promise((ok, no) => { const s = document.createElement('script'); window.onYouTubeIframeAPIReady = ok; s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytListo = null; no(); }; document.head.append(s); setTimeout(no, 9000); }); }
async function preparaYT() {
  const c = E.cancion; $('yt').hidden = false; $('yt').innerHTML = '<div id="ytp"></div>'; yt = null;
  try { await cargaYT(); } catch { if (E.cancion === c) { $('yt').hidden = true; aviso('YouTube no cargó aquí. Revisa tu internet y vuelve a abrir la página.', 8000); } return; }
  if (E.cancion !== c) return;
  yt = new YT.Player('ytp', {height: 200, width: '100%', videoId: c.youtube, playerVars: {playsinline: 1, rel: 0}, events: {
    onStateChange: e => { if (E.cancion !== c) return; sonando = e.data === 1; ytT = yt.getCurrentTime(); ytP = performance.now() / 1000; boton(); },
    onError: () => c.respaldo && !c.intento ? (c.intento = 1, yt.cueVideoById(c.respaldo)) : aviso('Ese video no deja reproducirse fuera de YouTube. Cambia el código de YouTube en config.js.', 8000)}});
}
function calla() { sonando = false; if (grupo) { try { grupo.gain.setTargetAtTime(0, ctx.currentTime, .03); } catch {} } audio?.pause(); if (yt?.pauseVideo) yt.pauseVideo(); boton(); }
async function suena() {
  const c = E.cancion; if (c.youtube) { if (yt?.playVideo) yt.playVideo(); else aviso('YouTube todavía está cargando.'); return; }
  motor(); const r = ctx.resume();
  if (c.url) { if (!audio) { audio = new Audio(); audio.loop = true; ctx.createMediaElementSource(audio).connect(sal); } if (audio.dataset.u !== c.url) { audio.src = c.url; audio.dataset.u = c.url; }
    try { await audio.play(); } catch { return aviso('No pude abrir ese audio. Prueba con un .mp3 o .m4a.'); } sonando = true; }
  else { await r; if (E.cancion !== c) return; grupo = ctx.createGain(); grupo.connect(sal); const b = Math.ceil(tums()); anc = {t: ctx.currentTime + .08, b}; sig = b; sonando = true; }
  boton();
}

// ---------- fondo
let med = null, medV = false, tF = performance.now();
function ponFondo(f) {
  E.fondo = f; med = null; tF = performance.now(); const u = f.url || f.archivo || anim.cielo, ec = esc; pinta(); if (!u) return;
  const vid = f.video ?? /\.(mp4|mov|webm|m4v)$/i.test(u), el = document.createElement(vid ? 'video' : 'img'), mal = () => E.fondo === f && aviso('No pude abrir ese fondo. Prueba con una foto .jpg o un video .mp4.');
  el.onerror = mal; if (vid) { Object.assign(el, {muted: true, loop: true, playsInline: true}); el.onloadeddata = () => { if (E.fondo !== f || esc !== ec) return; med = el; medV = true; tF = performance.now(); el.play().catch(() => {}); }; }
  else el.onload = () => { if (E.fondo !== f || esc !== ec) return; const k = Math.min(1, 2048 / Math.max(el.naturalWidth, el.naturalHeight)), c = document.createElement('canvas'); c.width = el.naturalWidth * k; c.height = el.naturalHeight * k; c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); medV = false; esc.fondo(c, c.width, c.height, f.horizonte || anim.horizonte); med = c; tF = performance.now(); };
  el.src = u; if (vid) el.load();
}

// ---------- menú
const opc = (caja, lista, act, elige) => { $(caja).replaceChildren(...lista.map(([v, n]) => { const b = document.createElement('button'); b.className = 'o'; b.textContent = n; b.setAttribute('aria-pressed', v === act); b.onclick = () => elige(v); return b; })); };
function ponCancion(c, o = {}) { const s = sonando; calla(); if (yt?.destroy) { try { yt.destroy(); } catch {} } yt = null; $('yt').hidden = true; E.cancion = c; c.url ||= c.archivo; E.bpm = o.bpm ?? c.bpm; E.paso = o.paso ?? c.paso; E.fase = o.fase ?? c.fase ?? 0; if (c.youtube) preparaYT(); else if (s) suena(); pinta(); }
function pinta() {
  if (!anim) return;
  opc('anims', C.animaciones.map(a => [a, a.nombre]), anim, ponAnim); opc('fondos', fondos.map(f => [f, f.nombre]), E.fondo, ponFondo);
  opc('paso', [1, 2, 3, 4].map(n => [n, n + ' tum']), E.paso, n => { E.paso = n; pinta(); });
  opc('estilo', [['cambia', 'Se va armando'], ['letras', 'Ya armado']], E.estilo, v => { E.estilo = v; tF = performance.now(); pinta(); });
  $('elef').setAttribute('aria-pressed', E.elefante); $('bpm').value = E.bpm; $('bpmo').textContent = Math.round(E.bpm) + ' por minuto';
  const loc = E.fondo?.local && 'tu fondo';
  $('nota').textContent = loc ? `Ojo: ${loc} solo está en este celular y no viaja con el link. Súbelo a GitHub y agrégalo en config.js, o descarga la escena.` : 'El link guarda todo lo que elegiste. Quien lo abra toca la pantalla y suena la canción.';
  esc.personas(E.p1, E.p2); esc.texto(E.titulo, E.detalle, ...anim.sello);
}
$('gente').innerHTML = ['p1', 'p2'].map((p, i) => `<div>Persona ${i + 1}</div><div class="col">${['Camisa', 'Pantalón', 'Pelo', 'Piel'].map((n, j) => `<label>${n}<input type="color" id="${p}c${j}"></label>`).join('')}</div><div class="f" style="margin-bottom:16px">${['Pelo largo', 'Barba', 'Gafas'].map((n, j) => `<button class="o" id="${p}x${j + 4}">${n}</button>`).join('')}</div>`).join('');
for (const p of ['p1', 'p2']) { for (let j = 0; j < 4; j++) { const e = $(p + 'c' + j); e.value = E[p][j]; e.oninput = () => { E[p][j] = e.value; esc.personas(E.p1, E.p2); }; } for (const j of [4, 5, 6]) { const b = $(p + 'x' + j), f = () => b.setAttribute('aria-pressed', !!E[p][j]); f(); b.onclick = () => { E[p][j] = E[p][j] ? 0 : 1; f(); esc.personas(E.p1, E.p2); }; } }
$('titulo').value = E.titulo; $('detalle').value = E.detalle; for (const k of ['titulo', 'detalle']) $(k).oninput = () => { E[k] = $(k).value; esc.texto(E.titulo, E.detalle, ...anim.sello); };
$('elef').onclick = () => { E.elefante = !E.elefante; pinta(); };
$('bpm').oninput = () => cambiaBpm(+$('bpm').value);
function cambiaBpm(v) { const b = tums(); if (E.cancion.ritmo != null && sonando) { anc = {t: anc.t + (sig - anc.b) * 60 / E.bpm, b: sig}; E.bpm = v; } else { E.bpm = v; E.fase += b - tums(); } $('bpmo').textContent = Math.round(v) + ' por minuto'; $('bpm').value = v; }
let taps = []; $('tap').onclick = () => {
  const n = performance.now(); if (taps.length && n - taps.at(-1) > 2200) taps = []; taps.push(n); taps = taps.slice(-9);
  if (taps.length < 4) { $('tap').textContent = `Sigue: ${4 - taps.length} más`; return; }
  const v = Math.min(170, Math.max(50, 60000 * (taps.length - 1) / (n - taps[0]))); cambiaBpm(v); if (!(E.cancion.ritmo != null && sonando)) { const b = tums(); E.fase += Math.round(b) - b; } $('tap').textContent = `¡Eso! ${Math.round(v)} por minuto`; };
$('otra').onclick = () => otra(1);
{ let x0 = null, y0; const m = $('marco'); m.addEventListener('touchstart', e => { x0 = e.target.closest('#hoja,#barra,#rec') ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive: true}); // también deslizando el dedo
  m.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) otra(dx < 0 ? 1 : -1); }, {passive: true}); }
$('fFondo').onchange = e => { const f = e.target.files[0]; if (!f) return; const x = {id: '', nombre: f.name, url: URL.createObjectURL(f), video: f.type.startsWith('video'), local: 1}; fondos.push(x); ponFondo(x); };
const menu = v => { $('lista').hidden = !v; $('flecha').setAttribute('aria-expanded', v); $('flecha').setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú'); if (v) $('pista').hidden = true; mueve(); };
$('flecha').onclick = () => menu($('lista').hidden); $('lista').addEventListener('click', () => menu(false));
$('marco').addEventListener('click', e => { if (!e.target.closest('.cv')) return; if (!$('lista').hidden) menu(false); else if (primera && !sonando && !grab) suena(); }); // el primer toque pone la música
setTimeout(() => $('pista').hidden = true, 9000);
$('play').onclick = () => sonando ? calla() : suena(); $('abre').onclick = () => { $('hoja').hidden = false; $('barra').hidden = true; $('cierra').focus(); }; const cierra = () => { $('hoja').hidden = true; $('barra').hidden = false; $('flecha').focus({focusVisible: false}); }; $('cierra').onclick = cierra;
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('hoja').hidden) cierra(); else menu(false); });
let quieto; function mueve() { $('barra').classList.remove('quieta'); clearTimeout(quieto); quieto = setTimeout(() => $('lista').hidden && $('barra').classList.add('quieta'), 3500); } addEventListener('pointerdown', mueve); addEventListener('pointermove', mueve); addEventListener('click', mueve);
$('firma').append('Hecho por '); { const a = document.createElement('a'); a.href = 'https://github.com/' + C.autor; a.textContent = '@' + C.autor; $('firma').append(a); }

function enlace() { const p = new URLSearchParams({a: anim.id}), c = E.cancion; if (c.id) p.set('c', c.id); p.set('b', E.bpm.toFixed(2)); p.set('k', E.paso); p.set('f', (((E.fase % 24) + 24) % 24).toFixed(2)); if (E.fondo.id && E.fondo.id !== 'propio') p.set('o', E.fondo.id); p.set('v', E.estilo); p.set('e', E.elefante ? 1 : 0);
  if (E.titulo) p.set('t', E.titulo); if (E.detalle) p.set('d', E.detalle); for (const k of ['p1', 'p2']) p.set(k, E[k].map(x => String(x).replace('#', '')).join('-')); return location.origin + location.pathname + '?' + p; }
$('link').onclick = async () => { const u = enlace(); try { await navigator.clipboard.writeText(u); aviso('Link copiado. Pégalo en WhatsApp.'); } catch { aviso(u, 20000); } };

// ---------- grabar
// graba la escena puesta, en vertical (1080 x 1920) y sin música. Empieza justo en un tum, para montarle la canción fácil
let gT = 0, gB = 0;
function graba() {
  if (grab) return; const cv = esc.cv, dura = E.estilo === 'cambia' ? 32 : 20;
  const tipo = window.MediaRecorder && cv.captureStream && ['video/mp4;codecs=avc1.640033', 'video/mp4;codecs=avc1.4d0033', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  if (!tipo) return aviso('Este navegador no puede grabar. Usa la grabación de pantalla del celular.');
  if (!$('hoja').hidden) cierra(); menu(false); $('barra').hidden = true; $('pista').hidden = true; $('aviso').hidden = true; esc.tam(1080, 1920);
  const pz = [], s = cv.captureStream(30), g = grab = new MediaRecorder(s, {mimeType: tipo, videoBitsPerSecond: 10e6}); let bien = false;
  gB = Math.ceil((tums() + 2400) / (2 * E.paso)) * 2 * E.paso; gT = tF = performance.now();
  g.ondataavailable = e => e.data.size && pz.push(e.data);
  const cuenta = () => { const q = Math.ceil(dura - (performance.now() - gT) / 1000); if (q <= 0) { bien = true; g.stop(); } else $('rect').textContent = `Preparando el video… ${q} s`; }, reloj = setInterval(cuenta, 250);
  g.onstop = () => {
    clearInterval(reloj); s.getTracks().forEach(t => t.stop()); grab = null; tF = performance.now(); if (!bien) return finGraba();
    const mp4 = tipo.includes('mp4'), f = new File(pz, `elephant-${anim.id}.${mp4 ? 'mp4' : 'webm'}`, {type: tipo.split(';')[0]});
    $('rect').textContent = 'Tu video está listo, sin música.'; $('recn').textContent = 'Cerrar'; $('recs').hidden = false; $('recs').focus();
    $('recs').onclick = async () => {
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); return finGraba(); } catch (e) { if (e.name === 'AbortError') return; } } // en el celular: "Guardar video"
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); finGraba(); };
  };
  $('recs').hidden = true; $('recn').textContent = 'Cancelar'; $('recn').onclick = () => grab ? grab.stop() : finGraba(); $('rec').hidden = false; g.start(500); cuenta();
}
function finGraba() { $('rec').hidden = true; $('barra').hidden = false; }
$('graba').onclick = $('baja').onclick = graba;

// ---------- cada cuadro
let nv = 0, tv = 0, med0 = 0; // si el celular no alcanza, baja un poco la resolución
function cuadro() {
  { const a = performance.now(); if (tv && a - tv < 400) { nv++; med0 += a - tv; if (nv === 90) { if (med0 / nv > 26 && cal > .5 && !grab) cal *= .82; nv = 0; med0 = 0; } } tv = a; }
  const n = performance.now(), m = $('marco'), fina = anim.escena === 2, dp = Math.min(devicePixelRatio || 1, fina ? 3 : 2) * cal, k = Math.min(1, (fina ? 2600 : 1920) / (m.clientHeight * dp), (fina ? 2200 : 1920) / (m.clientWidth * dp)); if (!grab && m.clientWidth) esc.tam(Math.round(m.clientWidth * dp * k) & ~1, Math.round(m.clientHeight * dp * k) & ~1);
  if (med && medV && med.readyState > 1) { if (med.paused) med.play().catch(() => {}); esc.fondo(med, med.videoWidth, med.videoHeight, anim.horizonte); }
  if (E.estilo === 'cambia' && (n - tF) / 1000 > 100) tF = n;                                    // al final las letras se sueltan y vuelve a empezar
  const s = E.estilo === 'cambia' ? (n - tF) / 1000 : 60, r = (a, b) => Math.min(1, Math.max(0, (s - a) / (b - a))), ease = x => x * x * (3 - 2 * x);
  const arma = {w1: s < 2.2 ? r(.3, 2.2) : 2, alto: s < 6 ? -.1 + 2.3 * r(2, 5.6) : 9, e1: med ? r(9, 17) : 0, e2: 0, ver: E.elefante ? r(15, 22) * 1.13 - .13 : -1, w2: s < 9 ? r(6.5, 8.5) : 2, fin: r(95, 98.5) * 1.01,
    ...(anim.escena === 2 ? {anda: s < 3 ? 1.05 * ease(r(.1, 2.8)) : 9, alto: s < 4 ? -.1 + 2.3 * r(.3, 3.4) : 9, crece: s < 4.5 ? 1.6 * r(.2, 4.2) : 9, e1: med ? r(.2, 4.8) : 0, ver: E.elefante ? r(1.5, 6) * 1.13 - .13 : -1, w2: s < 5 ? r(1.5, 3.2) : 2} /* todo a la vez */ : {lejos: s < 3.6 ? -4 + 44 * r(.2, 3.6) ** 2 : 1e6, crece: s < 13 ? 1.75 * ease(r(4.5, 12.5)) : 3})};
  if (arma.fin) arma.ver = Math.min(arma.ver, 1 - arma.fin * 1.2);
  const B = grab ? gB + (n - gT) / 1000 * E.bpm / 60 : Math.max(0, tums() + 2400);
  esc.pinta({B, k: E.paso, t: n / 1000, ...arma, ...window.PRUEBA}); requestAnimationFrame(cuadro);
}
{  const busca = (l, id, d) => l.find(x => x.id === id) || l.find(x => x.id === d) || l[0], o = {}; if (q.has('b')) o.bpm = num(q.get('b'), 50, 170, 84); if (q.has('k')) o.paso = Math.round(num(q.get('k'), 1, 4, 2)); if (q.has('f')) o.fase = num(q.get('f'), 0, 24, 0);
  ponCancion(busca(canciones, q.get('c'), I.cancion), o); E.fondo = busca(fondos, q.get('o'), I.fondo); ponAnim(busca(C.animaciones, q.get('a'), I.animacion)); }
addEventListener('visibilitychange', () => document.hidden && E.cancion.ritmo != null && sonando && calla());
window.APP = {graba, otra, get anim() { return anim.id; }, t0: () => tF, E, tums, enlace, suena, get sonando() { return sonando; }}; requestAnimationFrame(cuadro);
})();
