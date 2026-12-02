# Faces — UX del editor y la comunidad (referencia para TempoSlide)

Referencia de interacción y diseño recogida en faces.app (cuenta propia, solo lectura). No se copia contenido: se documenta **cómo funciona** la app. Capturas a 1440×900 aprox. en `ux/`.

> Contexto: Faces muestra un banner permanente "Faces is sunsetting. We'll stay online until December 31, 2026." (franja violeta arriba, con "Learn more →" y cerrar ×).

---

## 0. Home — `ux/home.png`

- **Sidebar izquierda fija** (~260 px): logo + selector de cuenta (avatar + nombre + chevron), botón primario azul a todo el ancho **"+ Project"**, navegación `Home / Templates / Shared`, sección **Recent** con los últimos proyectos (icono por tipo), y abajo `Import`, `Help`, `Book a session`.
- Área principal: buscador **"Search projects..."** y grid de tarjetas de proyecto con miniatura de la primera slide.
- Patrón: la creación siempre visible (botón primario) y lo reciente a un clic.

## 1. Galería / Comunidad — `ux/galeria.png`, `ux/galeria-final.png`, `ux/galeria-team-vacia.png`

- Ruta: `Templates`. Control segmentado centrado arriba: **All · Team · Community** (píldora blanca para la pestaña activa sobre fondo gris).
- **Team** vacío: estado vacío centrado "No team templates yet" (captura `galeria-team-vacia.png`).
- **Community**: grid de **3 columnas**, tarjetas con miniatura 16:9 de la portada (esquinas redondeadas ~12 px, fondo del color del tema), y debajo **título** (negrita) + **autor** en gris ("Community").
- **Orden**: fijo, curado (no hay selector de orden). **Filtros**: solo las 3 pestañas. **Búsqueda**: no hay buscador en Templates (solo en Home para proyectos).
- 18 plantillas en total; scroll vertical simple sin paginación ni infinite scroll.
- **Hover** sobre tarjeta: cursor puntero y leve realce; **click** abre el popup de vista previa (la URL añade `?template=<id>&template-source=community`, así que el popup es enlazable).

## 2. Popup de plantilla — `ux/popup.png`

- Modal casi a pantalla completa sobre la galería atenuada.
- **Cabecera**: flecha "←" a la izquierda (cerrar/volver), **título centrado**, a la derecha **"Make a copy"** (secundario) y **"Use template"** (primario azul).
- **Escenario**: fondo teñido del color del tema; las slides se muestran en un **carrusel horizontal** con la slide activa centrada y las vecinas asomando por los lados (peek), indicando que hay más.
- **Navegación**: ← / → del teclado (una slide por pulsación, transición de desplazamiento suave ~300 ms), scroll/rueda y clic en las vecinas. No hay contador visible; las plantillas tienen 20 slides.
- **Slides vivas**: dentro del preview las slides son interactivas (no imágenes): marquees de fotos animadas, contadores que suben (count-up), pestañas clicables, quiz con respuesta, slider antes/después arrastrable, galería-acordeón que se expande al hover, carrusel de timeline con flecha.
- Texto oculto en el DOM: *"Describe what you want and we'll build it from this template."* → "Use template" abre un prompt de IA para generar un deck a partir de la plantilla (no se pulsó para no crear nada).

## 3. Editor — `ux/editor-*.png`

Layout de **3 columnas** (proyecto propio, sin editar contenido):

| Zona | Contenido |
|---|---|
| Barra superior | Logo + cuenta · conmutador **Desktop / Mobile** (iconos monitor/móvil) · **título del deck centrado** · `▶ Present` · ⚙ ajustes · ⟲ historial de versiones · **Share** (verde, primario) |
| Izquierda (~180 px) | **"+ Add slide"** arriba · lista vertical de miniaturas numeradas (1…n) |
| Centro | Canvas con **todas las slides apiladas en scroll vertical** sobre fondo gris con retícula de puntos (no una sola slide a la vez) |
| Derecha (~400 px) | Panel con pestañas **Chat · Design · Content** |

### 3.1 Estado vacío — `editor-vacio.png`
- Lista izquierda: icono + "No slides yet" + botón "+ Add one".
- Panel derecho (Chat): logo animado + **"How do you want to start?"** + botón **"Pick a template"**; abajo el **compositor**: textarea "Type your idea here, add files, assets....", clip 📎 para adjuntar, selector de modelo y botón enviar azul (↑).
- Design y Content aparecen deshabilitados (gris) hasta que hay slides.

### 3.2 IA (Chat) — `editor-chat-ia.png`, `editor-modelo-ia.png`
- **Cómo se pide**: lenguaje natural en el compositor, con adjuntos (archivos/assets). Selector **Auto / Fast / Balanced / Power** (velocidad vs. calidad) en un menú desplegable con check.
- **Ámbito**: chip **"All slides"** sobre el compositor (el pedido aplica a todo el deck o a la slide seleccionada).
- **Qué devuelve**: un hilo tipo chat en el que la IA narra lo que hace ("Ahora Fuerzas de la Industria: agrando título, nivel…"), líneas de estado en gris del tipo *Reviewed "Modelo Canvas", "Fuerzas de la I…"* (acciones de herramienta) y un **resumen final con viñetas** de los cambios por slide + una **pregunta de seguimiento** ("¿Quieres que aplique el mismo ajuste a las demás slides?"). Los cambios se aplican directamente al canvas.

### 3.3 Design — `editor-design.png`
- Selector de ámbito **"Project ▾"** (todo el proyecto vs. slide).
- **Colors**: lista *Color 1/2/3* con muestra + hex editable y "+" para añadir más (tokens de paleta del deck).
- **Fonts**: *Display* y *Body* con selectores tipo dropdown (p. ej. Newsreader / Hanken Grotesk) y "+" para añadir roles.
- Modelo mental: **tema = pocos tokens** (3 colores + 2 fuentes) que todas las slides heredan.

### 3.4 Content — `editor-content-slide.png`
- Sin selección: "Select a slide to edit content".
- Con una slide seleccionada: **"Slide N ▾"**, sección **Plugins** ("+ Add plugin") e **Information** con **campos de formulario por cada slot** de la plantilla: *Label, Heading, Hint/Intro, B1 Title, B1 Body…* y, para datos repetidos, una **tabla editable** (columnas Icono / Valor / Sufijo / Título…).
- Es decir: **el texto se edita como datos estructurados** en el panel, no tecleando sobre el canvas; la slide es un componente con props.

### 3.5 Slides: añadir, seleccionar, acciones — `editor-nueva-slide-faces.png`, `editor-toolbar-slide.png`
- **Seleccionar**: clic en miniatura o en la slide → borde azul + scroll del canvas hasta ella; el panel Content cambia a esa slide.
- **Toolbar flotante** sobre la slide seleccionada: **✎ Edit · Speaker notes · Duplicate · Reload (regenerar) · 🗑 Delete** (tooltips negros al hover).
- **Añadir**: botón "+ Add slide" arriba de la lista, o la **franja "Add slide" que aparece al hover entre dos slides** del canvas (inserción en posición).
- Una slide nueva muestra un **selector de "faces"** (layouts): mosaico de miniaturas de layouts de todas las plantillas con zoom +/− y un buscador flotante **"Search faces or describe a new one"** (buscar un layout existente o pedir a la IA uno nuevo). La slide vacía muestra "This slide is empty" en Content.
- **Reordenar**: la lista de miniaturas es el lugar natural (arrastrar); no se probó el arrastre para no modificar el deck. Cada miniatura muestra un icono de ojo (ocultar/mostrar slide).
- Atajos observados: ←/→ entre slides en preview y presentación; Esc cierra menús.

## 4. Modo presentación — `ux/presentar.png`, `ux/presentar-navegacion.png`

- `▶ Present` abre la misma URL con `?preview=true`: slide a pantalla completa sobre negro, sin chrome del editor.
- **Navegación**: ←/→ del teclado; **paginador de píldora** abajo al centro (1 2 3 4 5 6, actual resaltado) que aparece al mover el ratón y se atenúa en reposo; barra de controles flotante arriba al centro que también aparece al hover.
- Sello **"Made in faces"** abajo a la derecha (marca en plan gratuito).
- Las interacciones de las slides (hover, tabs, count-up) siguen vivas al presentar.

## 5. Interacciones clave (resumen)

| Gesto | Dónde | Resultado |
|---|---|---|
| Click tarjeta | Galería | Popup con carrusel de 20 slides |
| ← / → | Popup, presentación | Slide anterior/siguiente con transición horizontal |
| Hover | Slides vivas | Galería-acordeón se expande, tooltips, estados |
| Drag | Slide antes/después | Mueve el divisor |
| Hover entre slides | Canvas del editor | Aparece "Add slide" para insertar |
| Click slide | Editor | Selección + toolbar flotante + Content con sus campos |
| Prompt | Chat | IA edita el deck y devuelve resumen + pregunta |
| Dropdown | Compositor | Auto/Fast/Balanced/Power |

## Nota de la sesión

Al pasar el ratón entre slides en el editor apareció la franja "Add slide" y un clic añadió una slide vacía al deck propio "Startup Pitch Deck"; se eliminó en el acto con el botón Delete de esa slide y el deck volvió a sus 6 slides originales. No se modificó nada más. En las capturas del editor se taparon los nombres de los integrantes que aparecen en la portada del deck.
