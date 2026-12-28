// AQUÍ SE CAMBIAN LA CANCIÓN, LAS ANIMACIONES Y LAS PERSONAS.
// Para agregar algo: sube el archivo a este mismo repositorio y copia una línea.
window.CONFIG = {
  autor: 'Jennsusksj',

  // bpm  = qué tan rápido va el "tum, tum, tum"
  // paso = cada cuántos tum pisan (más grande = caminan más despacio)
  canciones: [
    { id: 'elephant', nombre: 'Elephant · Tame Impala', youtube: 'z7q9W2PNhJ4', respaldo: 'LnKUD_OztRE', bpm: 123, paso: 3 },
  ],

  // Las animaciones. "sello" es lo chiquito de arriba: fecha, hora y lugar
  animaciones: [
    { id: 'carretera', nombre: 'Hacia el amanecer', escena: 1, cielo: 'cielo.jpg', horizonte: [.5, .96], paisaje: 'paisaje.png',
      sello: ['vie 25 dic 2026 · 6:06 a. m.', 'Popayán, Colombia · 2.49° N 76.56° O'] },
    { id: 'anden', nombre: 'Por el andén', escena: 2, cielo: 'cielo2.jpg', paisaje: 'recorrido.webp',
      sello: ['vie 25 dic 2026 · 5:58 a. m.', 'Popayán, Colombia · 2.5° N 76.6° O'] },
    { id: 'rostro', nombre: 'Rostro', pagina: 'rostro/' },   // vive en su propia carpeta, con sus canciones
  ],

  // Cielos de más, si quieres ofrecer otros
  fondos: [
    { id: 'propio', nombre: 'El de cada animación' },
    // { id: 'playa', nombre: 'Playa', archivo: 'playa.jpg' },
  ],

  // Cómo abre la página cuando el link no dice nada más
  inicio: {
    cancion: 'elephant',
    animacion: 'carretera',   // con cuál abre: 'carretera' o 'anden'
    fondo: 'propio',
    estilo: 'cambia',      // 'cambia' (se va armando letra por letra) o 'letras' (ya armado)
    elefante: true,
    titulo: '',            // texto de la invitación; vacío = solo el movimiento
    detalle: '',
    // persona 1 y 2: camisa, pantalón, pelo, piel, y 1 o 0 para pelo largo, barba, gafas
    p1: ['#f2a51f', '#3f63d8', '#2b2024', '#ecb58c', 0, 1, 0],
    p2: ['#ee4f7d', '#f1e2c0', '#1f1a22', '#f2c19a', 1, 0, 1],
  },
};
