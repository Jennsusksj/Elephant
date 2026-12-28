# Elephant

Dos personas hechas de letras caminan despacio, viviendo la música, por una carretera hacia el amanecer, al ritmo de "Elephant" de Tame Impala. Sirve como invitación: eliges fondo, colores y texto, y mandas el link.

Página: https://jennsusksj.github.io/Elephant/

Hecho por [@Jennsusksj](https://github.com/Jennsusksj).

## Publicarla

1. Crea un repositorio público y sube todos los archivos de esta carpeta, sueltos.
2. Entra a **Settings > Pages**, elige **Deploy from a branch**, rama **main**, carpeta **/ (root)**, y guarda.
3. En unos minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Hacer una invitación

Abre la página, toca **Personalizar**, elige todo y toca **Copiar link**. El link guarda lo que elegiste.

## Cambiar la canción, el fondo o las personas

Todo está en `config.js`:

- **Canción:** `youtube` es el código del video, `respaldo` otro video por si el primero falla, `bpm` qué tan rápido va el "tum" y `paso` cada cuántos tum pisan. La música suena desde el video oficial de YouTube.
- **Fondo:** sube el archivo al repositorio y agrega una línea como `{ id: 'playa', nombre: 'Playa', archivo: 'playa.jpg', horizonte: [.5, .6] },`. `horizonte` es el punto de la foto donde se pierde el camino.
- **Fecha y lugar:** `sello` es el texto chiquito de arriba.
- **Personas:** `p1` y `p2` tienen camisa, pantalón, pelo, piel, y 1 o 0 para pelo largo, barba y gafas.

Si después de un cambio la página se ve igual, sube el número de `?v=5` al final de `index.html` (en las tres líneas) para que los celulares carguen lo nuevo.

## Archivos

| Archivo | Qué es |
|---|---|
| `config.js` | Canción, fondos, personas y valores iniciales |
| `index.html` | La página y el menú |
| `escena.js` | El dibujo 3D y la caminata |
| `app.js` | Música, ritmo, link y grabación |
| `cielo.jpg` | El cielo del amanecer |
| `paisaje.png` | Árboles y seto: cada pixel es una letra |
| `letra.woff2` | Letra JetBrains Mono (licencia SIL OFL 1.1) |
