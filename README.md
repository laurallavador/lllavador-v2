# Portfolio de Laura Llavador, edición en color

Web estática, sin instalación ni compilación. Abre index.html, o sirve la carpeta con `python -m http.server 8000`.

- **css/site.css**: todo el diseño. Los colores, radios y tamaños están arriba, en `:root`. El color de cada proyecto es `--field` (busca `.case-nextport`, `.case-compressflow`, `.case-comida`).
- **js/pit.js**: los personajes que caen en la portada. Usa Matter.js (js/matter.min.js, licencia MIT).
- **js/site.js**: ojos que siguen el cursor, menú móvil, pestañas de Product preview y visor de capturas.
- **js/theme.js**: modo claro y oscuro.
- **asset/**: tus imágenes, vídeo y CV originales, más la tipografía Host Grotesk (licencia OFL).

## Idiomas

Las páginas en inglés están en la raíz y las de español en la carpeta **es/**, con los mismos nombres. Comparten estilos, scripts e imágenes. Si cambias un texto, cámbialo en las dos. El selector EN / ES es un enlace a la misma página en el otro idioma. Los enlaces `hreflang` del `<head>` usan https://www.laurallavador.com/: cámbialos si publicas en otro dominio.

Con la preferencia de reducir movimiento activada en el sistema, no hay animaciones y los personajes aparecen ya colocados.

## Publicar en tu VPS

Actualiza el repositorio en el VPS y sirve como directorio público la carpeta que contiene index.html. No hace falta ejecutar ningún proceso de Node.js. La versión en español queda en /es/. Si quieres rutas sin extensión, como /kimera, configura esa equivalencia en tu servidor web, también para /es/.

Esta versión sustituye los CSS, JS y tipografías de la anterior, que siguen en la rama main.
