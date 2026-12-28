// Menú, música y link de invitación. Las canciones y fondos se cambian en config.js.
(async () => {
const $ = id => document.getElementById(id), C = window.CONFIG, q = new URLSearchParams(location.search);
let tAv; const aviso = (t, ms = 5000) => { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(tAv); tAv = setTimeout(() => $('aviso').hidden = true, ms); };
const hexOk = h => /^#[0-9a-f]{6}$/i.test(h), num = (v, a, b, d) => { v = parseFloat(v); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };

// ---------- estado: lo del link manda; si no, config.js
const I = C.inicio, pers = (s, d) => { const a = (s || '').split('-'); return a.length === 5 && a.slice(0, 4).every(h => hexOk('#' + h)) ? [...a.slice(0, 4).map(h => '#' + h), +a[4] ? 1 : 0] : [...d]; };
const E = {cancion: null, fondo: null, estilo: q.get('v') || I.estilo, elefante: q.has('e') ? q.get('e') === '1' : I.elefante, titulo: q.get('t') ?? I.titulo, detalle: q.get('d') ?? I.detalle, p1: pers(q.get('p1'), I.p1), p2: pers(q.get('p2'), I.p2), bpm: 84, paso: 2, fase: 0};
const canciones = [...C.canciones], fondos = [...C.fondos];

try { await Promise.race([document.fonts.load('700 40px Letra'), new Promise(r => setTimeout(r, 2500))]); } catch {}
let esc; try { esc = crearEscena($('cv')); } catch (e) { console.error(e); }
if (!esc) return aviso('Este navegador no puede dibujar la escena (necesita WebGL 2). Prueba con Chrome o Safari actualizado.', 1e9);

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
function boton() { $('play').textContent = sonando ? 'Pausar' : 'Poner música'; }
function cargaYT() { return ytListo ||= new Promise((ok, no) => { const s = document.createElement('script'); window.onYouTubeIframeAPIReady = ok; s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytListo = null; no(); }; document.head.append(s); setTimeout(no, 9000); }); }
async function preparaYT() {
  const c = E.cancion; $('yt').hidden = false; $('yt').innerHTML = '<div id="ytp"></div>'; yt = null;
  try { await cargaYT(); } catch { if (E.cancion === c) { $('yt').hidden = true; aviso('YouTube no cargó aquí. En tu página de GitHub sí funciona; mientras tanto prueba otro ritmo o un audio tuyo.', 8000); } return; }
  if (E.cancion !== c) return;
  yt = new YT.Player('ytp', {height: 200, width: '100%', videoId: c.youtube, playerVars: {playsinline: 1, rel: 0}, events: {
    onStateChange: e => { if (E.cancion !== c) return; sonando = e.data === 1; ytT = yt.getCurrentTime(); ytP = performance.now() / 1000; boton(); },
    onError: () => aviso('Ese video no deja reproducirse fuera de YouTube. Prueba con otro link de la misma canción.', 8000)}});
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
async function mide(blob) { // calcula el tum de un audio propio
  motor(); const b = await ctx.decodeAudioData(await blob.arrayBuffer()), d = b.getChannelData(0), H = Math.round(b.sampleRate / 100), n = Math.min(6000, Math.floor(d.length / H)), e = new Float32Array(n); let y = 0, a = 1 - Math.exp(-2 * Math.PI * 180 / b.sampleRate), pr = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < H; j++) { y += a * (d[i * H + j] - y); s += y * y; } s = Math.log(1e-6 + s / H); e[i] = i ? Math.max(0, s - pr) : 0; pr = s; }
  const m = e.reduce((x, y) => x + y, 0) / n; for (let i = 0; i < n; i++) e[i] -= m;
  let mej = [-1e9, 84, 0]; const ac = L => { let s = 0, k = Math.floor(L), f = L - k; for (let i = 0; i + k + 1 < n; i++) s += e[i] * (e[i + k] * (1 - f) + e[i + k + 1] * f); return s; };
  for (let bpm = 60; bpm <= 160; bpm += .25) { const L = 6000 / bpm, s = (ac(L) + .5 * ac(2 * L)) * Math.exp(-.5 * (Math.log2(bpm / 105) / .7) ** 2); if (s > mej[0]) mej = [s, bpm, 0]; }
  const L = 6000 / mej[1]; let fa = [-1e9, 0]; for (let o = 0; o < L; o++) { let s = 0; for (let x = o; x < n; x += L) s += e[Math.round(x)] || 0; if (s > fa[0]) fa = [s, o]; }
  return {bpm: mej[1], fase: -(fa[1] / L)};
}

// ---------- fondo
let med = null, medV = false, tF = performance.now();
function ponFondo(f) {
  E.fondo = f; med = null; tF = performance.now(); const u = f.url || f.archivo; pinta(); if (!u) return;
  const vid = f.video ?? /\.(mp4|mov|webm|m4v)$/i.test(u), el = document.createElement(vid ? 'video' : 'img'), mal = () => E.fondo === f && aviso('No pude abrir ese fondo. Prueba con una foto .jpg o un video .mp4.');
  el.onerror = mal; if (vid) { Object.assign(el, {muted: true, loop: true, playsInline: true}); el.onloadeddata = () => { if (E.fondo !== f) return; med = el; medV = true; tF = performance.now(); el.play().catch(() => {}); }; }
  else el.onload = () => { if (E.fondo !== f) return; const k = Math.min(1, 2048 / Math.max(el.naturalWidth, el.naturalHeight)), c = document.createElement('canvas'); c.width = el.naturalWidth * k; c.height = el.naturalHeight * k; c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); medV = false; esc.fondo(c, c.width, c.height); med = c; tF = performance.now(); };
  el.src = u; if (vid) el.load();
}

// ---------- menú
const opc = (caja, lista, act, elige) => { $(caja).replaceChildren(...lista.map(([v, n]) => { const b = document.createElement('button'); b.className = 'o'; b.textContent = n; b.setAttribute('aria-pressed', v === act); b.onclick = () => elige(v); return b; })); };
function ponCancion(c, o = {}) { const s = sonando; calla(); if (yt?.destroy) { try { yt.destroy(); } catch {} } yt = null; $('yt').hidden = true; E.cancion = c; c.url ||= c.archivo; E.bpm = o.bpm ?? c.bpm; E.paso = o.paso ?? c.paso; E.fase = o.fase ?? c.fase ?? 0; if (c.youtube) preparaYT(); else if (s) suena(); pinta(); }
function pinta() {
  opc('canciones', canciones.map(c => [c, c.nombre]), E.cancion, c => ponCancion(c)); opc('fondos', fondos.map(f => [f, f.nombre]), E.fondo, ponFondo);
  opc('paso', [1, 2, 3, 4].map(n => [n, n + ' tum']), E.paso, n => { E.paso = n; pinta(); });
  opc('estilo', [['cambia', 'De noche a real'], ['letras', 'En letras'], ['real', 'Real']], E.estilo, v => { E.estilo = v; tF = performance.now(); pinta(); });
  $('elef').setAttribute('aria-pressed', E.elefante); $('bpm').value = E.bpm; $('bpmo').textContent = Math.round(E.bpm) + ' por minuto';
  const loc = [E.cancion?.local && 'tu audio', E.fondo?.local && 'tu fondo'].filter(Boolean).join(' y ');
  $('nota').textContent = loc ? `Ojo: ${loc} solo está en este celular y no viaja con el link. Súbelo a GitHub y agrégalo en config.js, o graba el video.` : 'El link guarda todo lo que elegiste. Quien lo abra toca “Poner música” y listo.';
  esc.personas(E.p1, E.p2); esc.texto(E.titulo, E.detalle);
}
$('gente').innerHTML = ['p1', 'p2'].map((p, i) => `<div>Persona ${i + 1}</div><div class="col">${['Camisa', 'Pantalón', 'Pelo', 'Piel'].map((n, j) => `<label>${n}<input type="color" id="${p}c${j}"></label>`).join('')}</div><div class="f" style="margin-bottom:16px"><button class="o" id="${p}l">Pelo largo</button></div>`).join('');
for (const p of ['p1', 'p2']) { for (let j = 0; j < 4; j++) { const e = $(p + 'c' + j); e.value = E[p][j]; e.oninput = () => { E[p][j] = e.value; esc.personas(E.p1, E.p2); }; } const b = $(p + 'l'), f = () => b.setAttribute('aria-pressed', !!E[p][4]); f(); b.onclick = () => { E[p][4] = E[p][4] ? 0 : 1; f(); esc.personas(E.p1, E.p2); }; }
$('titulo').value = E.titulo; $('detalle').value = E.detalle; for (const k of ['titulo', 'detalle']) $(k).oninput = () => { E[k] = $(k).value; esc.texto(E.titulo, E.detalle); };
$('elef').onclick = () => { E.elefante = !E.elefante; tEl = performance.now(); pinta(); };
$('bpm').oninput = () => cambiaBpm(+$('bpm').value);
function cambiaBpm(v) { const b = tums(); if (E.cancion.ritmo != null && sonando) { anc = {t: anc.t + (sig - anc.b) * 60 / E.bpm, b: sig}; E.bpm = v; } else { E.bpm = v; E.fase += b - tums(); } $('bpmo').textContent = Math.round(v) + ' por minuto'; $('bpm').value = v; }
let taps = []; $('tap').onclick = () => {
  const n = performance.now(); if (taps.length && n - taps.at(-1) > 2200) taps = []; taps.push(n); taps = taps.slice(-9);
  if (taps.length < 4) { $('tap').textContent = `Sigue: ${4 - taps.length} más`; return; }
  const v = Math.min(170, Math.max(50, 60000 * (taps.length - 1) / (n - taps[0]))); cambiaBpm(v); if (!(E.cancion.ritmo != null && sonando)) { const b = tums(); E.fase += Math.round(b) - b; } $('tap').textContent = `¡Eso! ${Math.round(v)} por minuto`; };
$('fAudio').onchange = async e => { const f = e.target.files[0]; if (!f) return; const c = {id: '', nombre: f.name, url: URL.createObjectURL(f), bpm: 84, paso: 2, local: 1}; canciones.push(c); motor(); ponCancion(c); suena(); aviso('Buscando el tum de tu canción…');
  try { const m = await mide(f); c.bpm = m.bpm; c.fase = m.fase; c.paso = m.bpm > 110 ? 3 : 2; if (E.cancion === c) { E.bpm = c.bpm; E.fase = c.fase; E.paso = c.paso; pinta(); aviso(`Le calculé ${Math.round(m.bpm)} por minuto. Si no cuadra, toca el botón en cada “tum”.`); } } catch { aviso('No pude calcular el ritmo. Toca el botón en cada “tum”.'); } };
$('ytl').onchange = () => { const m = $('ytl').value.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/); if (!m) return $('ytl').value && aviso('No reconozco ese link de YouTube.'); const c = {id: 'yt', nombre: 'Mi canción de YouTube', youtube: m[1], bpm: 100, paso: 2}; const i = canciones.findIndex(x => x.id === 'yt'); i < 0 ? canciones.push(c) : canciones[i] = c; ponCancion(c); aviso('Dale play y toca el botón en cada “tum” para que caminen al ritmo.', 7000); };
$('fFondo').onchange = e => { const f = e.target.files[0]; if (!f) return; const x = {id: '', nombre: f.name, url: URL.createObjectURL(f), video: f.type.startsWith('video'), local: 1}; fondos.push(x); ponFondo(x); };
$('play').onclick = () => sonando ? calla() : suena(); $('abre').onclick = () => { $('hoja').hidden = false; $('barra').hidden = true; $('cierra').focus(); }; const cierra = () => { $('hoja').hidden = true; $('barra').hidden = false; $('abre').focus(); }; $('cierra').onclick = cierra;
addEventListener('keydown', e => e.key === 'Escape' && !$('hoja').hidden && cierra());
let quieto; const mueve = () => { $('barra').classList.remove('quieta'); clearTimeout(quieto); quieto = setTimeout(() => sonando && !grab && $('barra').classList.add('quieta'), 3500); }; addEventListener('pointerdown', mueve); addEventListener('pointermove', mueve); addEventListener('click', mueve);
$('firma').append('Hecho por '); { const a = document.createElement('a'); a.href = 'https://github.com/' + C.autor; a.textContent = '@' + C.autor; $('firma').append(a); }

function enlace() { const p = new URLSearchParams(), c = E.cancion; if (c.youtube && c.id === 'yt') p.set('yt', c.youtube); else if (c.id) p.set('c', c.id); p.set('b', E.bpm.toFixed(2)); p.set('k', E.paso); p.set('f', (((E.fase % 24) + 24) % 24).toFixed(2)); if (E.fondo.id) p.set('o', E.fondo.id); p.set('v', E.estilo); p.set('e', E.elefante ? 1 : 0);
  if (E.titulo) p.set('t', E.titulo); if (E.detalle) p.set('d', E.detalle); for (const k of ['p1', 'p2']) p.set(k, E[k].map(x => String(x).replace('#', '')).join('-')); return location.origin + location.pathname + '?' + p; }
$('link').onclick = async () => { const u = enlace(); try { await navigator.clipboard.writeText(u); aviso('Link copiado. Pégalo en WhatsApp.'); } catch { aviso(u, 20000); } };

// ---------- grabar
let grab = null; $('graba').onclick = async () => {
  if (grab) return grab.stop(); const cv = $('cv'); if (!cv.captureStream || !window.MediaRecorder) return aviso('Este navegador no puede grabar. Usa la grabación de pantalla del celular.');
  const tipo = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); const conA = !E.cancion.youtube; if (conA && !sonando) await suena();
  const s = cv.captureStream(30); if (conA && dest) dest.stream.getAudioTracks().forEach(t => s.addTrack(t)); const pz = []; tF = tEl = performance.now(); grab = new MediaRecorder(s, {mimeType: tipo, videoBitsPerSecond: 9e6});
  grab.ondataavailable = e => e.data.size && pz.push(e.data); const fin = setTimeout(() => grab?.stop(), 20000);
  grab.onstop = () => { clearTimeout(fin); grab = null; $('graba').textContent = 'Grabar video de 20 s'; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(pz, {type: tipo})); a.download = 'caminata.' + (tipo.includes('mp4') ? 'mp4' : 'webm'); a.click(); aviso(conA ? 'Video listo.' : 'Video listo, sin sonido: el audio de YouTube no se puede grabar. Ponle la canción al subirlo a Instagram o TikTok.', 9000); };
  grab.start(500); $('graba').textContent = 'Parar y guardar'; cierra(); aviso('Grabando 20 segundos…'); };

// ---------- cada cuadro
let tEl = performance.now(), vis = 0;
function cuadro() {
  const n = performance.now(), m = $('marco'), dp = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, 1920 / (m.clientHeight * dp), 1920 / (m.clientWidth * dp)); if (!grab && m.clientWidth) esc.tam(Math.round(m.clientWidth * dp * k) & ~1, Math.round(m.clientHeight * dp * k) & ~1);
  if (med && medV && med.readyState > 1) { if (med.paused) med.play().catch(() => {}); esc.fondo(med, med.videoWidth, med.videoHeight); }
  const s = (n - tF) / 1000, r = (a, b) => Math.min(1, Math.max(0, (s - a) / (b - a))); let e1 = 0, e2 = 0;
  if (med) { if (E.estilo === 'cambia') { e1 = r(6, 10); e2 = r(12, 15.5); } else { e1 = r(0, 1.6); e2 = E.estilo === 'real' ? r(0, 1.6) : 0; } }
  const ver = E.elefante ? Math.min(1, (n - tEl) / 1000 / 5 - .12) : -1; let B = Math.max(0, tums() + 2400);
  if (window.PRUEBA) ({B, e1, e2} = {B, e1, e2, ...window.PRUEBA}); esc.pinta({B, k: E.paso, t: n / 1000, e1, e2, ver: window.PRUEBA?.ver ?? ver}); requestAnimationFrame(cuadro);
}
{ const y = q.get('yt'); if (y && /^[\w-]{11}$/.test(y)) canciones.push({id: 'yt', nombre: 'Canción de la invitación', youtube: y, bpm: 100, paso: 2});
  const busca = (l, id, d) => l.find(x => x.id === id) || l.find(x => x.id === d) || l[0], o = {}; if (q.has('b')) o.bpm = num(q.get('b'), 50, 170, 84); if (q.has('k')) o.paso = Math.round(num(q.get('k'), 1, 4, 2)); if (q.has('f')) o.fase = num(q.get('f'), 0, 24, 0);
  ponCancion(busca(canciones, y ? 'yt' : q.get('c'), I.cancion), o); ponFondo(busca(fondos, q.get('o'), I.fondo)); }
addEventListener('visibilitychange', () => document.hidden && E.cancion.ritmo != null && sonando && calla());
window.APP = {E, tums, mide, enlace, suena, get sonando() { return sonando; }}; requestAnimationFrame(cuadro);
})();
