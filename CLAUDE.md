# MBA Finance Guide: estándar editorial y de publicación

Sitio estático en GitHub Pages (`main` = producción, dominio mbafinanceguide.com).
Objetivo: aprobación y permanencia en Google AdSense. Cada artículo nuevo debe cumplir TODO lo de abajo.
Para redactar o revisar textos, usar la skill `humanizer:humanizer` (modo embebido) además de estas reglas.

## 1. Tema
- Una intención de búsqueda concreta que el sitio aún no cubra (revisar carpetas existentes antes).
- Slug evergreen, en inglés, sin año salvo que el año sea parte del tema (`how-to-pay-for-an-mba`, no `...-2026`).
- Cada artículo pertenece a una sección: `programas` (MBA Programs), `carreras` (Careers & Salaries),
  `tecnico` (Technical Finance) o `preparacion` (GMAT Prep / Admissions).

## 2. Contenido
- Inglés de EE. UU. Cuerpo de 1.700–2.500 palabras. Público: candidatos a MBA y a carreras en finanzas.
- Investigar antes de escribir. **Cada cifra concreta sale de una fuente leída en esa sesión**, se atribuye en
  la frase y se enlaza (`rel="noopener" target="_blank"`). Sin fuente verificable, no hay cifra.
  Nunca inventar estadísticas, citas, personas, encuestas ni "nuestra investigación".
- Preferir fuentes primarias (informes de empleo de escuelas, GMAC, BLS, NACE, CFA Institute, Federal Student Aid,
  páginas oficiales). Si se usa una fuente secundaria o una estimación, decirlo en el texto.
- Debe incluir: al menos una `<table class="data-table">` con datos reales; un gráfico SVG con datos reales
  (ver §4); una caja `<div class="key-point"><div class="kp-title">…</div><p>…</p></div>`; pasos, ejemplos
  o cronogramas accionables; una sección "Frequently asked questions" con 4–5 `<h3>`; y "Sources" al final.
- Decir con honestidad para quién NO es el camino y cuáles son los trade-offs.
- 2–4 enlaces internos relevantes, solo a carpetas que existan (más `/calculator/`, `/comparador/`,
  `/glosario/`, `/quiz/`).
- Autor: "MBA Finance Guide Editorial Team". Voz editorial en plural ("we"), nunca "I".

## 3. Redacción humana (obligatorio)
- Párrafos de 2–4 frases con longitud de frase variada. Nada de una frase por párrafo.
- Sin guiones largos (— o –) en el texto. Usar punto, coma, dos puntos o paréntesis.
- Prohibido: "not X but Y" y variantes ("it's not just…", "This does not mean X. It means Y."),
  frases de cierre que repiten la idea ("That matters."), tríadas forzadas, "Let's dive in",
  "Here's the thing", "In today's…", "at its core", "the real question is".
- Palabras prohibidas: delve, landscape (abstracto), crucial, pivotal, robust (figurado), seamless,
  leverage (verbo), unlock, navigate (figurado), showcase, underscore, testament, vibrant, tapestry,
  meticulous, game-changer, additionally, furthermore, moreover.
- Negrita solo cuando aporta (máx. 1–2 por sección). Encabezados en "sentence case".
- No hablar de IA, AdSense ni de cómo se escribió el artículo.

## 4. Imágenes
- Portada: `/images/<slug>.jpg`, JPEG real 1200×675, < 200 KB, estilo de la marca (azul marino #0d1526,
  dorado #c9a84c), generada con `tools/make-cover.py`. Nada de imágenes con marca de agua ni texto deformado.
- En el `<img>` de portada: `width="1200" height="675" loading="eager" fetchpriority="high"` y `alt` descriptivo.
- Gráfico de datos dentro del artículo: SVG en línea generado con `tools/make-chart.js` a partir de un JSON con
  datos reales y su fuente; va en un `<figure>` con `<figcaption>` que cita la fuente.

## 5. Página del artículo
Copiar la estructura de un artículo reciente y actualizar TODO lo específico: `<title>` (≤ 60 caracteres antes de
" | MBA Finance Guide"), meta description / og / twitter (mismo texto, ≤ 155), canonical, og:url, og:image,
twitter:image, breadcrumb (HTML + JSON-LD), cat-badge, portada, `<h1>`, meta-row (fecha real + minutos
de lectura a 230 ppm), TOC con ids únicos, tags, related articles, JSON-LD `BlogPosting` (headline, description,
image, url, datePublished = dateModified = fecha real de publicación, wordCount real, keywords) y `FAQPage`
idéntico al FAQ visible.

## 6. Integración al publicar
1. `sitemap.xml`: nueva `<url>` con lastmod = fecha de publicación.
2. `index.html`: entrada al INICIO de `HOME_ARTICLES` + título en `PAGE_TITLES`, y regenerar las 9 tarjetas
   prerenderizadas de `#home-articles-grid` (deben coincidir con `HOME_ARTICLES.slice(0,9)`).
3. Tarjeta en la página de su sección (`programas/`, `carreras/`, `tecnico/` o `preparacion/`), al principio.
4. `Articulos/indexar.txt`: añadir la URL. `publish-tool.html`: añadir entrada para redes.
5. Validar: JSON-LD parsea, palabras ≥ 1.700, enlaces internos existen, sin guiones largos ni palabras prohibidas.
6. Commit en español o inglés con descripción clara; push a `main`; comprobar la URL en vivo.

## 7. Borradores (artículos listos, aún sin publicar)
`borradores/<slug>/` (ignorado por git) guarda `index.html`, `cover.jpg`, `card.json` y `chart.json`.
Para publicar uno: mover `index.html` a `<slug>/index.html` y `cover.jpg` a `images/<slug>.jpg`; cambiar la fecha
(datePublished, dateModified, `<time>` del meta-row) a la del día; añadir `tags` a `card.json` si faltan;
`node tools/publish-article.js borradores/<slug>/card.json <YYYY-MM-DD>`; validar (§6.5); commit, push y
comprobar en vivo; borrar `borradores/<slug>/`.

## 8. Diseño y código (plugins instalados: impeccable, hallmark, ponytail, mattpocock-skills)
- **Antes de cada push que toque HTML/CSS**: correr el detector de impeccable y no subir si aparecen hallazgos
  nuevos de `low-contrast`, `marquee`, `pulsing-dot`, `gradient-text` o `side-tab`:
  `sh "$(ls -d ~/.claude/plugins/cache/impeccable/impeccable/*/skills/impeccable/scripts | head -1)/impeccable" detect --no-advisory <archivos>`
  (línea base 2026-12-07 tras el restyle: 180 hallazgos, 0 de contraste; el resto es de marca: crema, sombras navy).
- Restyle hallmark (marca conservada): sin eyebrows ni etiquetas en mayúsculas espaciadas, sin emojis como iconos, sin "·" en metadatos
  ni flechas pegadas a enlaces, contenido visible sin JS (nada con `opacity:0` que dependa de un script), cifras del hero
  solo verificables. Linter: `node ~/.claude/plugins/cache/hallmark/hallmark/*/hallmark/scripts/sloplint.mjs <archivos> --genre editorial`.
- Tokens de color: texto dorado sobre fondo claro usa `var(--gold-ink)` (#7D6118), nunca `--gold`/`--gold2`;
  texto secundario `var(--text3)` (#5A6785). Blanco translúcido sobre navy: opacidad ≥ 0.6. Sin animaciones infinitas
  decorativas, sin texto con degradado, sin glow de color.
- Página nueva o rediseño de una sección: skill `hallmark` (o `/impeccable craft`) y revisión final con
  `/impeccable critique` + `/impeccable audit`. Un rediseño completo del sitio se decide con el usuario.
- Scripts (`tools/`): estilo `ponytail` (lo más simple que funcione, stdlib primero, sin abstracciones no pedidas).
- Bugs: skill `diagnosing-bugs`; cambios de lógica: `tdd`; revisión antes de push grande: `code-review`
  (mattpocock-skills).

## 9. Ritmo
Publicar 2–3 artículos por semana, repartidos en días distintos. No pedir revisión de AdSense hasta llevar
4–6 semanas publicando con constancia.
