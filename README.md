# Portfolio de Laura Llavador, edición en color

Web estática, sin instalación ni compilación. Abre index.html, o sirve la carpeta con `python -m http.server 8000`.

- **css/site.css**: todo el diseño. Los colores, radios y tamaños están arriba, en `:root`. El color de cada proyecto es `--field` (busca `.case-nextport`, `.case-compressflow`, `.case-comida`, `.case-honeymayem`, `.case-keyla`, `.case-damel`).
- **js/pit.js**: los personajes que caen en la portada. Usa Matter.js (js/matter.min.js, licencia MIT).
- **js/site.js**: ojos que siguen el cursor, menú móvil, pestañas de Product preview y visor de capturas.
- **js/motion.js**: los cambios de foco al hacer scroll (tarjetas apiladas, carrusel de pantallas, recorrido de Miel Mayem, títulos y menú). Lo que ya se ha enfocado se queda nítido. La pausa entre proyectos es `--hold` (función `fit`): más alto, más scroll. Si quitas su línea `<script>` de una página, esa página se queda estática y completa.
- **js/theme.js**: modo claro y oscuro.
- **asset/**: tus imágenes, vídeo y CV originales (LauraLlavadorCV.pdf en inglés, LauraLlavadorCV-ES.pdf en español), más la tipografía Host Grotesk (licencia OFL).

## Idiomas

Las páginas en inglés están en la raíz y las de español en la carpeta **es/**, con los mismos nombres. Comparten estilos, scripts e imágenes. Si cambias un texto, cámbialo en las dos. El selector EN / ES es un enlace a la misma página en el otro idioma. Los enlaces `hreflang` del `<head>` usan https://www.laurallavador.com/: cámbialos si publicas en otro dominio.

Con la preferencia de reducir movimiento activada en el sistema, no hay animaciones y los personajes aparecen ya colocados.

## Publicar en tu VPS

Actualiza el repositorio en el VPS y sirve como directorio público la carpeta que contiene index.html. No hace falta ejecutar ningún proceso de Node.js. La versión en español queda en /es/. Si quieres rutas sin extensión, como /kimera, configura esa equivalencia en tu servidor web, también para /es/.

## Lista de proyectos en el menú

Está en el bloque `work-menu` del `<header>` de cada página, con las miniaturas en **asset/menu/** (fondo transparente, el color sale de `.wm-…` en css/site.css). El menú de móvil la copia sola desde ahí. Al añadir un proyecto, añade su `<li>` en todas las páginas.
