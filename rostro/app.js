// La canción del rostro. Con "apple" va el enlace de Apple Music (se abre su reproductor);
// también se puede poner youtube: 'CODIGO' en lugar de apple.
const CANCIONES = [
  {nombre: 'Every Christmas', apple: 'https://music.apple.com/co/album/every-christmas-ocean/6852820293?i=6852820294'},
];
const BPM = 76;   // pulso suave mientras no hay un audio propio
const ARMA = 3, PINTA = 3.2, PASADA = 1.9, PASADAS = 9;   // segundos: cuánto tarda en armarse, cuándo entra la brocha, cuánto dura cada pasada y cuántas son
(async () => {
const $ = id => document.getElementById(id); let tA; const aviso = t => { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(tA); tA = setTimeout(() => $('aviso').hidden = true, 6000); };
try { await Promise.race([document.fonts.load('700 40px Letra'), new Promise(r => setTimeout(r, 2500))]); } catch {}
const im = new Image(); await new Promise(r => { im.onload = im.onerror = r; im.src = 'retrato.jpg'; }); const cv = $('cv'); let es; try { es = crearRostro(cv, im); } catch (e) { console.error(e); }
if (!es) return aviso('Este navegador no puede dibujarlo. Prueba con Chrome o Safari actualizado.');
// ---------- música: el pulso sale de los graves de la canción
let ctx, an, dat, au, src = '', prom = 0, golpe = 0, t0 = performance.now(), grab = null, cal = 1;
$('play').hidden = !src; const suena = () => au && !au.paused;
async function pon() {
  if (!src) return; if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); au = new Audio(); au.loop = true; an = ctx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .3; dat = new Uint8Array(an.frequencyBinCount); ctx.createMediaElementSource(au).connect(an); an.connect(ctx.destination); }
  ctx.resume(); if (au.dataset.s !== src) { au.src = src; au.dataset.s = src; } try { await au.play(); t0 = performance.now(); } catch { aviso('No pude abrir ese audio. Prueba con un .mp3 o .m4a.'); } $('play').textContent = suena() ? 'Pausar' : 'Poner música';
}
$('play').onclick = () => { if (suena()) { au.pause(); $('play').textContent = 'Poner música'; } else pon(); };
$('audio').onchange = e => { const f = e.target.files[0]; if (!f) return; src = URL.createObjectURL(f); $('play').hidden = false; quitaYT(); pon(); };
// ---------- el reproductor se ve abajo mientras suena
let yt, listo; const cargaYT = () => listo ||= new Promise((ok, no) => { const s = document.createElement('script'); window.onYouTubeIframeAPIReady = ok; s.src = 'https://www.youtube.com/iframe_api'; s.onerror = no; document.head.append(s); setTimeout(no, 9000); }).catch(e => { listo = null; throw e; });
const quitaYT = () => { try { yt?.destroy(); } catch {} yt = null; $('yt').innerHTML = ''; $('yt').className = ''; $('yt').hidden = $('sin').hidden = true; };
async function ponYT(c) {
  if (suena()) { au.pause(); $('play').textContent = 'Poner música'; } quitaYT(); $('yt').hidden = $('sin').hidden = false;
  if (c.apple) { const f = document.createElement('iframe'); f.title = 'Reproductor de Apple Music: ' + c.nombre; f.allow = 'autoplay *; encrypted-media *; clipboard-write'; f.src = c.apple.replace('//music.', '//embed.music.') + '&theme=dark'; $('yt').className = 'apple'; $('yt').append(f); return; }
  $('yt').innerHTML = '<div id="ytp"></div>';
  try { await cargaYT(); } catch { quitaYT(); return aviso('YouTube no abre en esta vista. En la página publicada sí se conecta.'); }
  yt = new YT.Player('ytp', {height: 200, width: '100%', videoId: c.youtube, playerVars: {playsinline: 1, rel: 0, autoplay: 1}, events: {onReady: e => e.target.playVideo(), onError: () => { quitaYT(); aviso('Ese video no deja reproducirse fuera de YouTube.'); }}});
}
$('canciones').append(...CANCIONES.map(c => { const b = document.createElement('button'); b.className = 'b'; b.textContent = c.nombre; b.onclick = () => ponYT(c); return b; })); $('sin').onclick = quitaYT;
// la primera vez que se toca el reproductor, el rostro vuelve a aparecer: así empieza junto con la canción
addEventListener('blur', () => setTimeout(() => { const f = document.activeElement; if (f?.tagName === 'IFRAME' && $('yt').contains(f) && !f.dataset.ya && !grab) { f.dataset.ya = 1; t0 = performance.now(); } }, 0));
// ---------- color: azul y rojo son el estilo tinta; letras es el original
let tinta = {rojo: 2, letras: 0}[new URLSearchParams(location.search).get('color')] ?? 1;
const colores = [...document.querySelectorAll('[data-tinta]')], marca = () => colores.forEach(b => b.setAttribute('aria-pressed', +b.dataset.tinta === tinta)); marca();
for (const b of colores) b.onclick = () => { if (grab) return; tinta = +b.dataset.tinta; marca(); t0 = performance.now(); };
// ---------- menú
let qt; const mueve = () => { $('barra').classList.remove('quieta'); clearTimeout(qt); qt = setTimeout(() => $('lista').hidden && $('barra').classList.add('quieta'), 3000); }; addEventListener('pointerdown', mueve); mueve();
const menu = v => { $('lista').hidden = !v; $('flecha').setAttribute('aria-expanded', v); $('flecha').setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú'); mueve(); };
$('flecha').onclick = () => menu($('lista').hidden); $('lista').addEventListener('click', e => e.target.closest('button') && menu(false)); $('audio').addEventListener('change', () => menu(false));
let toco = false; cv.onclick = () => { if (!$('lista').hidden) menu(false); else if (!toco && !suena()) { toco = true; if (src) pon(); else if ($('yt').hidden && CANCIONES[0]) ponYT(CANCIONES[0]); } }; addEventListener('keydown', e => e.key === 'Escape' && menu(false)); $('otra').onclick = () => t0 = performance.now();
// ---------- volver a las otras escenas: con el botón o deslizando el dedo de lado
const ve = a => location.assign('../?a=' + a); $('escena').onclick = () => ve('carretera'); let x0 = null, y0; cv.style.touchAction = 'none';
cv.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; }); cv.addEventListener('pointerup', e => { if (x0 === null || grab) return; const d = e.clientX - x0; if (Math.abs(d) > 60 && Math.abs(d) > 1.5 * Math.abs(e.clientY - y0)) ve(d < 0 ? 'carretera' : 'anden'); x0 = null; });
// ---------- descargar, sin música
$('baja').onclick = () => {
  const tipo = window.MediaRecorder && cv.captureStream && ['video/mp4;codecs=avc1.640033', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!tipo) return aviso('Este navegador no puede grabar. Usa la grabación de pantalla.');
  $('barra').hidden = true; es.tam(1080, 1920); const pz = [], s = cv.captureStream(30), g = grab = new MediaRecorder(s, {mimeType: tipo, videoBitsPerSecond: 10e6}), i = t0 = performance.now(); let bien = false; g.ondataavailable = e => e.data.size && pz.push(e.data);
  const fin = () => { $('rec').hidden = true; $('barra').hidden = false; }, cta = () => { const q = Math.ceil(23 - (performance.now() - i) / 1000); if (q <= 0) { bien = true; g.stop(); } else $('rect').textContent = `Preparando el video… ${q} s`; }, rj = setInterval(cta, 250);
  g.onstop = () => { clearInterval(rj); s.getTracks().forEach(t => t.stop()); grab = null; if (!bien) return fin(); const f = new File(pz, 'rostro.' + (tipo.includes('mp4') ? 'mp4' : 'webm'), {type: tipo.split(';')[0]}); $('rect').textContent = 'Tu video está listo, sin música.'; $('recn').textContent = 'Cerrar'; $('recs').hidden = false;
    $('recs').onclick = async () => { if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); return fin(); } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); fin(); }; };
  $('recs').hidden = true; $('recn').textContent = 'Cancelar'; $('recn').onclick = () => grab ? grab.stop() : fin(); $('rec').hidden = false; g.start(500); cta(); };
// ---------- cada cuadro
let tv = 0, nv = 0, sv = 0; const sua = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));
const brocha = x => x <= 0 ? 0 : Math.min(1, (Math.floor(x) + sua((x % 1) * 1.35)) / PASADAS);   // pasadas de brocha, con una pausa entre una y otra
(function cuadro() {
  const n = performance.now(), dt = n - tv; if (tv && dt < 400) { sv += dt; if (++nv === 60) { if (sv / nv > 26 && cal > .45 && !grab) cal *= .82; sv = nv = 0; } } tv = n;
  const w = innerWidth, h = cv.parentElement.clientHeight, dp = Math.min(devicePixelRatio || 1, 3) * cal, k = Math.min(1, 2600 / (h * dp), 2200 / (w * dp)); if (!grab) es.tam(Math.round(w * dp * k) & ~1, Math.round(h * dp * k) & ~1);
  const t = (n - t0) / 1000; let g;
  if (suena()) { an.getByteFrequencyData(dat); let s = 0; for (let i = 1; i < 6; i++) s += dat[i] / 255 / 5; prom += (s - prom) * .03; g = Math.min(1, Math.max(0, (s - prom) * 5)); } else g = Math.exp(-((t * BPM / 60) % 1) * 5) * .7;
  golpe = Math.max(g, golpe * .86);
  // el rostro aparece una sola vez: se arma desde una esquina (0 a ARMA), llora, y desde los ojos se va derritiendo y yendo hacia atrás hasta quedar solo las letras
  es.pinta({t, golpe, arma: t < ARMA ? 1.35 * t / ARMA : 9, sale: sua((t - 1.5) / 2) * (1 - sua((t - PINTA - 1) / 4)), fin: 0, otra: 0, tinta, brocha: brocha((t - PINTA) / PASADA), derrite: 0, ...window.PRUEBA}); requestAnimationFrame(cuadro);
})();
window.APP = {t0: () => t0};
})();
