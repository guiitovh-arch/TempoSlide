# Resumen — Referencia de Faces para TempoSlide

## Cobertura

- **Decks en la comunidad**: 18 (pestaña Templates → Community; la pestaña Team está vacía y All muestra las mismas 18).
- **Documentados**: **18 de 18** en `decks.json`, cada uno con título, autor, categoría, tags, slideCount, estructura de las 20 slides `{type, summary}`, estilo `{palette, fonts, traits}` y 3–4 capturas PNG en `decks/<id>/`.
- **Faltantes**: ninguno.
- **Limitaciones**:
  - **Autor**: Faces solo muestra "Community" en todas las tarjetas; no hay autor individual.
  - **Prompt**: las plantillas no muestran prompt (`prompt: null`).
  - **URL**: el id interno de cada plantilla no se expone de forma legible (la query lleva un id opaco), así que `url` apunta a la galería de la comunidad.
  - **Paletas**: estimadas a ojo desde las capturas, no extraídas del CSS. El preview vive en un iframe de otro origen (faces.site) que no se puede inspeccionar.
  - **Fuentes**: indicadas como "tipo X", es decir, el parecido más cercano.
- **UX**: se capturaron la galería, el popup, el editor (vacío, chat de IA, selector de modelo, Design, Content, selector de layouts y toolbar de slide) y el modo presentación. Todo está en `ux.md` y `ux/`.

## Hallazgo estructural

Las 18 plantillas son **el mismo sistema de componentes con 18 temas distintos**. Todas tienen 20 slides, sacadas de una biblioteca común de unos 30 layouts, en un orden distinto en cada plantilla. Los tipos más frecuentes en `decks.json` son: process (28), cover (19), video, embed, map, form y closing (18 cada uno), donut (14), quiz (14), y tabs, problem-stats, market-size, stats y venn (12 cada uno). La identidad de cada deck viene casi entera del tema: paleta, tipografía, tratamiento de foto y ornamentos. La maquetación cambia poco.

## 10 patrones de diseño recurrentes

1. **Tema = pocos tokens.** Bastan 3 colores (fondo, tinta, acento) y 2 fuentes (display + body) para cambiar por completo la personalidad del deck. El panel Design expone justo eso.
2. **Eyebrow + titular + soporte.** Casi todas las slides abren con una etiqueta pequeña en versalitas espaciadas ("A SHORT LABEL OR EYEBROW"), un titular grande de 1 o 2 líneas y una frase de apoyo alineada a la derecha.
3. **Portada partida.** El titular va en la mitad superior y una franja de foto a sangre en la inferior, a veces con una fila de 5 ítems ("Item one · Item two…") sobre la foto.
4. **Tratamiento de foto unificado por tema.** Todas las fotos del deck comparten filtro: B/N, sepia, duotono azul o púrpura, dithering de 1 bit o tinte verde. Eso da coherencia aunque las imágenes sean de stock.
5. **Ornamento de identidad.** Un detalle gráfico repetido marca el tema: cinta de peligro (Industrial), sello rojo (Card Catalog), ● ■ ▲ (Bauhaus), cotas y anotaciones a mano (Blueprint), washi tape (Sketchbook), barra de ventana (1984, XP) o glow neón (Neon Wave).
6. **Datos como protagonistas.** Hay KPIs gigantes en 3 columnas con divisores y animación count-up, tarjetas de foto con un % superpuesto, y gráficos donut, barras, línea, cascada y embudo, siempre con titular a la izquierda y 1 o 2 gráficos a la derecha.
7. **Slides interactivas como parte del deck.** Quiz, pestañas, slider antes/después, galería-acordeón al hover, timeline en carrusel, embed de web en vivo y formulario. El deck se comporta como una mini web.
8. **Narrativa de pitch fija.** Problema → cómo funciona (3 o 4 pasos con foto) → mercado TAM/SAM/SOM → tracción y datos → equipo → testimonios → planes → Thank you con contactos.
9. **Mucho aire y retícula visible.** Márgenes amplios, filetes de 1 px entre columnas, retícula de puntos o cuadrícula de fondo, y numeración 01–04 en el color de acento.
10. **Contenido como datos.** Cada slide es un componente con slots (Label, Heading, Intro, B1 Title…) y tablas para elementos repetidos. El texto se edita en un panel de formulario o se pide a la IA, no se arrastran cajas libres. Esto permite cambiar el tema sin romper el layout.

## Ideas directas para TempoSlide

- Modelar las plantillas como **layouts + tema**, en lugar de diseños cerrados.
- Ofrecer un **selector de layouts con búsqueda o descripción a la IA** al añadir una slide.
- Usar un **panel de 3 pestañas**: Chat (IA), Design (tokens) y Content (campos de la slide).
- Hacer que la IA **responda con un resumen de los cambios y una pregunta de seguimiento**.
