// AQUÍ SE CAMBIAN LAS CANCIONES Y LOS FONDOS.
// Para agregar algo: sube el archivo a este mismo repositorio y copia una línea.
window.CONFIG = {
  autor: 'Jennsusksj',

  // bpm  = qué tan rápido va el "tum, tum, tum"
  // paso = cada cuántos tum pisan (más grande = caminan más despacio)
  canciones: [
    { id: 'pisada',     nombre: 'Pisada (ritmo propio)',     ritmo: 0, bpm: 84, paso: 2 },
    { id: 'medianoche', nombre: 'Medianoche (ritmo propio)', ritmo: 1, bpm: 76, paso: 2 },
    { id: 'trompa',     nombre: 'Trompa (ritmo propio)',     ritmo: 2, bpm: 96, paso: 2 },
    { id: 'elephant',   nombre: 'Elephant · Tame Impala',         youtube: 'LnKUD_OztRE', bpm: 123, paso: 3 },
    { id: 'howlin',     nombre: "Howlin' for You · The Black Keys", youtube: 'TLSpj7q6_mM', bpm: 133, paso: 3 },
    { id: 'wanna',      nombre: 'Do I Wanna Know? · Arctic Monkeys', youtube: 'bpOSxM0rNPM', bpm: 85, paso: 2 },
    // Con un audio que tengas derecho a compartir:
    // { id: 'mia', nombre: 'Mi canción', archivo: 'mi-cancion.mp3', bpm: 100, paso: 2 },
  ],

  fondos: [
    { id: 'noche',    nombre: 'Noche estrellada' },
    { id: 'amanecer', nombre: 'Amanecer', archivo: 'amanecer.mp4' },
    // { id: 'playa', nombre: 'Playa', archivo: 'playa.jpg' },
  ],

  // Cómo abre la página cuando el link no dice nada más
  inicio: {
    cancion: 'pisada',
    fondo: 'amanecer',
    estilo: 'cambia',      // 'letras', 'real' o 'cambia' (noche -> letras -> real)
    elefante: true,
    titulo: '',            // texto de la invitación; vacío = solo el movimiento
    detalle: '',
    // persona 1 y 2: camisa, pantalón, pelo, piel, y si el pelo es largo
    p1: ['#f2a51f', '#3f63d8', '#5a3220', '#b87848', 0],
    p2: ['#ee4f7d', '#f1e2c0', '#9c3f1d', '#e0a074', 1],
  },
};
