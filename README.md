# Elephant

Dos personas hechas de letras caminan despacio, viviendo la música mientras amanece, al ritmo de "Elephant" de Tame Impala. Sirve como invitación: eliges fondo, colores y texto, y mandas el link.

Página: https://jennsusksj.github.io/Elephant/

Hecho por [@Jennsusksj](https://github.com/Jennsusksj).

## Publicarla

1. Crea un repositorio público y sube todos los archivos de esta carpeta, sueltos.
2. Entra a **Settings > Pages**, elige **Deploy from a branch**, rama **main**, carpeta **/ (root)**, y guarda.
3. En unos minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Las animaciones

- **Hacia el amanecer:** caminan por la carretera, hacia el horizonte.
- **Por el andén:** caminan de lado, con letra más fina y el recorrido de otro video.
- **Rostro:** un retrato hecho de letras que aparece una sola vez y se borra a brochazos (con `PINTA`, `PASADA` y `PASADAS`, en `rostro/app.js`, se cambia cuándo entra la brocha, cuánto dura cada pasada y cuántas son; con `CUADRO`, en `rostro/rostro.js`, el tamaño del recuadro). Tiene tres colores: azul, rojo y letras; para abrir directo en uno, agrega `?color=azul`, `?color=rojo` o `?color=letras`. Está en la carpeta `rostro`, con su propia canción (se cambia al principio de `rostro/app.js`, con un enlace de Apple Music o un código de YouTube).

La flechita de abajo abre el menú. Las animaciones se cambian con **Otra escena** o deslizando el dedo de lado. La canción no se corta. Para abrir directo en una, agrega al link `?a=carretera` o `?a=anden`; el retrato abre en `/Elephant/rostro/`.

## Descargar una escena

En el menú, **Descargar escena** graba la animación que esté puesta (32 segundos, vertical, 1080 x 1920) y al final sale **Guardar video**. Va sin música por los derechos de autor; empieza justo en un "tum" para que sea fácil ponerle la canción en Instagram o TikTok.

## Hacer una invitación

Abre la página, abre el menú, toca **Editar**, elige todo y toca **Copiar link**. El link guarda lo que elegiste.

## Cambiar la canción, el fondo o las personas

Todo está en `config.js`:

- **Canción:** `youtube` es el código del video, `respaldo` otro video por si el primero falla, `bpm` qué tan rápido va el "tum" y `paso` cada cuántos tum pisan. La música suena desde el video oficial de YouTube.
- **Animaciones:** en `animaciones` están el cielo, el paisaje y el nombre de cada una; `animacion` dice con cuál abre.
- **Otro cielo:** sube la imagen y agrega una línea en `fondos` como `{ id: 'playa', nombre: 'Playa', archivo: 'playa.jpg' },`.
- **Fecha y lugar:** `sello` es el texto chiquito de arriba.
- **Personas:** `p1` y `p2` tienen camisa, pantalón, pelo, piel, y 1 o 0 para pelo largo, barba y gafas.

Si después de un cambio la página se ve igual, sube el número de `?v=17` al final de `index.html` (en todas las líneas) para que los celulares carguen lo nuevo.

## Archivos

| Archivo | Qué es |
|---|---|
| `config.js` | Canción, fondos, personas y valores iniciales |
| `index.html` | La página y el menú |
| `escena.js` | La animación "Hacia el amanecer" |
| `escena2.js` | La animación "Por el andén" |
| `app.js` | Música, ritmo, link y grabación |
| `cielo.jpg`, `paisaje.png` | Imágenes de la primera |
| `cielo2.jpg`, `recorrido.webp` | Imágenes de la segunda |
| `rostro/` | El retrato: página, animación y foto |
| `letra.woff2` | Letra JetBrains Mono (licencia SIL OFL 1.1) |
