# Portfolio de Laura Llavador · Del carrito al carguero

Web estática, sin instalación ni compilación, compatible con GitHub Pages. Abre index.html o sirve la carpeta con `python -m http.server 8000`.

- **css/site.css**: todo el diseño. Los colores y tamaños están arriba, en `:root`.
- **js/site.js**: portada (el carrito que se convierte en carguero), notas de Laura, comparador de tiendas, visor de capturas, aro y copiar email. Sin librerías.
- **js/travel.js**: la imagen que crece al abrir un caso y vuelve a su sitio al regresar. Los navegadores sin esa transición siguen el enlace normal.
- **js/theme.js**: modo claro y oscuro.
- **asset/**: imágenes, vídeo y CV originales. En **asset/crop/** están los encuadres sacados de esas capturas, sin retocar datos.
- **asset/fonts/**: Bricolage Grotesque y DM Sans, con licencia OFL.

## Sistema visual

- Un solo contenedor de 1280 px y la misma separación entre secciones.
- Cada captura va entera y recta sobre un fondo de color (`.stage`), siempre con el mismo radio, margen y sombra.
- Un color por proyecto: mango (Kimera), cielo (NextPort), arena (CompressFlow) y coral (No Hay Vida Sin Comida). El naranja es la firma de Laura.
- Los cuatro casos siguen el mismo orden: pregunta, imagen, resumen en cuatro columnas, decisiones y siguiente caso.

## Idiomas

El inglés está en la raíz y el castellano en **es/**, con los mismos nombres de archivo. Comparten estilos, scripts e imágenes. Si cambias un texto, cámbialo en las dos. Los enlaces `hreflang` del `<head>` usan https://www.laurallavador.com/.

## Notas de Laura

Cada nota es un `<aside class="note">` dentro de su `<figure class="annot">`. `data-x` y `data-y` son el punto de la captura al que apunta la línea, en porcentaje. `data-mx` y `data-my` son el mismo punto en el encuadre móvil.

## Movimiento

Con la preferencia de reducir movimiento activada en el sistema, todo aparece directamente en su estado final. Sin JavaScript, la portada, los textos y los enlaces siguen completos.
