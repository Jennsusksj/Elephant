# Elephant

Dos personas hechas de letras caminan despacio, de la mano, al ritmo de la canción que elijas. Sirve como invitación: eliges canción, fondo, colores y texto, y mandas el link.

Página: https://jennsusksj.github.io/elephant/

Hecho por [@Jennsusksj](https://github.com/Jennsusksj).

## Publicarla

1. Crea un repositorio público y sube todos los archivos de esta carpeta, sueltos.
2. Entra a **Settings > Pages**, elige **Deploy from a branch**, rama **main**, carpeta **/ (root)**, y guarda.
3. En unos minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Hacer una invitación

Abre la página, toca **Personalizar**, elige todo y toca **Copiar link**. El link guarda lo que elegiste.

## Agregar canciones y fondos

Todo está en `config.js`. Sube el archivo al repositorio y agrega una línea:

```js
{ id: 'playa', nombre: 'Playa', archivo: 'playa.jpg' },                          // fondo
{ id: 'mia', nombre: 'Mi canción', archivo: 'mi-cancion.mp3', bpm: 100, paso: 2 }, // canción
{ id: 'otra', nombre: 'Otra', youtube: 'CÓDIGO_DEL_VIDEO', bpm: 100, paso: 2 },    // YouTube
```

- `bpm`: qué tan rápido va el "tum". Si no lo sabes, usa el botón "Toca aquí en cada tum".
- `paso`: cada cuántos tum pisan. Más grande, más despacio.

No subas canciones comerciales como archivo: el repositorio es público y tienen derechos de autor. Para esas usa `youtube`, que las reproduce desde el video oficial.

## Archivos

| Archivo | Qué es |
|---|---|
| `config.js` | Canciones, fondos y valores iniciales |
| `index.html` | La página y el menú |
| `escena.js` | El dibujo 3D y la caminata |
| `app.js` | Música, ritmo, link y grabación |
| `amanecer.mp4` | Fondo de ejemplo |
| `letra.woff2` | Letra JetBrains Mono (licencia SIL OFL 1.1) |
