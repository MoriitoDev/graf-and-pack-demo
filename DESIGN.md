# DESIGN.md — Grafypack (Identidad Visual y Sistema de Diseño Web)

## 1. Concepto Creativo: *«Taller de Papel Kraft & Precisión Gráfica»*

Grafypack une dos mundos concretos desde 2002 en Mos (Pontevedra):
1. **La calidez táctil del papel kraft y el cartón** para panaderías, pastelerías, pizzerías y comercios de alimentación (kraft natural, blanco, bolsas con ventana, cajas de roscón y pizza).
2. **La precisión editorial y técnica de las artes gráficas** (medidas exactas en centímetros, fuelle lateral, impresión personalizada a 1–3 tintas, marcas CMYK en la sección de artes gráficas).

La página abre con una **ilustración transversal de la fábrica** en tonos cálidos que se funde con un cielo color papel crema, seguida de una secuencia de bandas de **papel mate con textura de fibra orgánica SVG** (`--paper-grain-svg` y `--paper-grain-dark-svg`) separadas por **costuras de papel rasgado** (`assets/media/paper-edge.svg`), sin *glassmorphism* ni retículas *dot-matrix*.

---

## 2. Sistema de Color y Superficies (Papel Mate, Kraft & Espresso)

### Superficies y Papel (Fondos con grano SVG)
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--paper` | `#FBF7F1` | Cielo inferior del hero, `#personalizacion`, `#calidad`, barra superior móvil y páginas legales. Grano `--paper-grain-svg`. |
| `--paper-white` | `#FFFFFF` | `#catalogo`, tarjetas de comparación, pasos de proceso, compromisos y hoja del formulario. Grano `--paper-grain-svg`. |
| `--paper-kraft` | `#F0E8DB` | `#catalogo-peek`, `#medidas` y banda de `#contacto`. Grano `--paper-grain-svg`. |
| `--obsidian` | `#1B1613` | `#nosotros`, `#artes-graficas`, `.diagram-blueprint`, `.quality-signature` y barra en modo oscuro. Grano `--paper-grain-dark-svg`. |
| `--obsidian-soft` | `#261F1A` | Tarjetas mate sobre fondo oscuro (cifras, historia, lema, instalaciones). |
| `--blueprint` | `#1B1613` | Plano técnico interactivo de medidas con trazos ámbar `#E3A857`. |
| Footer | `#14100D` | Pie de página editorial con grano `--paper-grain-dark-svg`. |

### Tintas y Acentos
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--ink` | `#211914` | Títulos, texto principal y botones primarios. |
| `--ink-soft` | `#57483D` | Párrafos y descripciones. |
| `--ink-muted` | `#6A584A` | Metadatos y etiquetas técnicas (contraste WCAG AA). |
| `--accent` | `#734C29` | Enlaces y textos de acento sobre fondos claros (WCAG AA ≥ 6.7:1). |
| `--accent-btn` | `#8F6238` | Botón hover primario, puntos de fábrica e indicadores activos (> 5.1:1 con blanco). |
| `--accent-deep` | `#7A5636` | Cláusula destacada del titular en el hero y hover de puntos. |
| `--accent-vivid` | `#B07F4B` | Pestañas activas y filetes. |
| `--accent-bright` | `#E3A857` | Acentos luminosos sobre fondos oscuros `#1B1613` (iconos, cifras, trazos de plano). |
| `--stock` | `#1F5B42` | Indicador «Habitualmente en stock». |
| `--order` | `#8A4F0B` | Indicador «Bajo pedido». |

### Radios, Texturas y Sombras (Escala unificada de 4 niveles)
- **Radios:** `--r-sm: 8px` · `--r-media: 12px` · `--r-card: 16px` · `--r-pill: 999px` (`--btn-radius` usa `--r-pill`).
- **Texturas:** `--paper-grain-svg` (papel claro/kraft, `220×220px`, `multiply`) y `--paper-grain-dark-svg` (espresso, `220×220px`, `screen`).
- **Costuras entre bandas:** `assets/media/paper-edge.svg` (`14px` desktop, `10px` ≤820px, `8px` ≤480px).
- **Sombras físicas de contacto:** `--shadow-contact`, `--shadow-soft`, `--shadow-lift`, `--shadow-dark` (sin halos ni desenfoques translúcidos).

### Franja Superior, Inferior y Progreso (4 tonos cálidos)
`linear-gradient(90deg, #C79A6B 0% 25%, #8F6238 25% 50%, #2F5D46 50% 75%, #211914 75% 100%)`

### Planchas Offset CMYK (Sección *Artes gráficas*)
- `--cmyk-c`: `#009FE3` · `--cmyk-m`: `#E4097F` · `--cmyk-y`: `#F7DF00` · `--cmyk-k`: `#211914`

---

## 3. Tipografía

Cargada vía Google Fonts:
- **Display / Titulares**: `Geist` (`400`, `500`, `600`, `700`).
- **Cuerpo / UI**: `Figtree` (`400`, `500`, `600`, `700`).
- **Técnica / Medidas**: `JetBrains Mono` (`400`, `500`) con `font-variant-numeric: tabular-nums`.
- **Móvil:** `h2` con `clamp(1.375rem, 5.6vw, 1.85rem)` y **`font-size: 16px`** obligatorio en todos los `input`, `select` y `textarea` para evitar auto-zoom en iOS Safari.

---

## 4. Breakpoints Responsive (`css/styles.css`)

| Rango | Comportamiento principal |
| :--- | :--- |
| **`>= 1024px`** | Barra superior editorial completa con enlaces centrados, split de catálogo con `.specimen-stage` sticky, ambos paneles de `#personalizacion` visibles y todos los `<details data-mobile-collapse>` abiertos. |
| **`821px–1023px`** | Ajuste específico de tablet para evitar compresión en `#glass-nav` (`.nav-track a`, `.nav-ext` y `.glass-nav-call` a `44px`). |
| **`<= 820px`** | Modo móvil/pantalla pequeña: navbar de una fila (logo + atajos + botón de menú) auto-ocultable, sin barra inferior; el menú abre el panel de navegación; patrones de reducción de scroll, acordeones `<details>` colapsados vía JS, `--space: 1.125rem` y `scroll-padding-top: calc(66px + env(safe-area-inset-top, 0px))`. |
| **`<= 480px`** | `--space: 1rem`, costuras `paper-edge.svg` reducidas a `8px` y navbar más compacta. |
| **`<= 360px`** | `--space: 0.75rem` y `#catalogo-peek` compacto (`gap: 8px`, `h3: 0.88rem`). |
| **`<= 820px` y `max-height: 700px`** | Hero ultra-compacto (panorama `clamp(168px, 28svh, 200px)`, miniatura `56×56px` y `<p>` oculto en `.mobile-zone-card`) para que la tarjeta sea legible en `360×667px`. |

---

## 5. Arquitectura de Navegación

1. **Escritorio (`> 820px`) — `#glass-nav`:** barra editorial en papel mate que cambia a modo oscuro (`is-dark`) al cruzar `#nosotros`, `#artes-graficas` y el footer, con `#scroll-progress` inferior de 4 tonos.
2. **Móvil (`<= 820px`) — Navbar editorial (`#glass-nav`): la barra de escritorio en móvil:**
   - Fija en `top: 0`, **una sola fila** de **`56px + env(safe-area-inset-top)`** con los mismos elementos que en escritorio y el mismo papel crema con grano SVG, cierre inferior de **papel rasgado** (`paper-edge.svg`, `10px` y `8px` en `<=480px`; `is-dark` en espresso en bandas oscuras). Sin cristal ni borde duro, con `safe-area` lateral.
   - En la misma fila: logo (`#inicio`, imagen de `30px` — `24px` en `<=480px`; tamaño estable claro/oscuro), píldora **`Presupuesto`** (`.nav-ext`, atajo a `#contacto` con `data-preset-tipo="presupuesto"`), teléfono (`tel:+34986473448`, atajo de llamada `44px` — el número solo se muestra desde `1280px`, igual que en escritorio) y **botón único de menú** (`.glass-nav-menu`, `44px`, `aria-expanded`/`aria-controls`) arriba a la derecha. `.nav-track` se oculta en móvil; todos los controles `>= 44px` con foco visible.
   - `#scroll-progress` de **`2px`** en el borde superior (oculto en `is-at-top`, como en escritorio).
   - **Auto-hide (`.is-hidden`)** al bajar (`scrollY > 120`, `delta > +8px`) y reaparición al subir (`delta < -6px`) o cerca del tope (`scrollY < 40`), unificado en un único `rAF` junto al *active section spy* (clamp `scrollY >= 0`, guardia `:focus-within`/`no-scroll`, respeto a `prefers-reduced-motion`). El modo `is-dark` se decide con la altura real de la barra (`offsetHeight`).
3. **Panel de navegación móvil (`.mobile-drawer`, lo abre el botón de menú):**
   - Panel lateral derecho en papel mate (grano SVG), `100dvh`, con `safe-area-inset-top`/`bottom`, **focus trap (`Tab`/`Shift+Tab`)** e **`inert`** sobre el fondo al abrirse; se cierra con la ✕, el backdrop, `Escape`, al tocar un enlace o al pasar a escritorio (`>820px`), devolviendo el foco al botón de menú.
   - Arriba, dos atajos: **Llamar** (`tel:+34986473448`, píldora de tinta) y **Contacto** (`#contacto` con `data-preset-tipo="presupuesto"`). Debajo, la lista de las 8 secciones de la página (`data-nav-link`) estilizada como la barra de escritorio: texto en `ink-soft` con el **trazo de pincelada** kraft bajo el texto —parcial al pasar/foco y completo en la sección actual (tinta + negrita), espejo de `aria-current`— y, al pie, horario y estado en vivo (`#drawer-open-status`, `data-open-status`) sincronizado con `#open-status`.
   - No existe barra inferior (`.mobile-bottom-bar` eliminado): el footer ya no reserva espacio inferior para ninguna barra fija.

---

## 6. Orden y Patrones de Reducción de Scroll en Móvil

1. **`#inicio` (Hero ilustrado):** `assets/media/landing_img.webp` (`2720×1536`) con encuadre fluido en móvil (`clamp(190px, 32svh, 252px)` sin márgenes negativos fijos), **único CTA primario** `.hero-mobile-cta` (`"Ver catálogo"`), sin `.hero-hint-pill` en `<= 820px`, 4 tabs + tarjeta compacta de zona (`.mobile-factory-panel`).
2. **Declaración editorial (`.statement-section`):** visible en escritorio; oculta en `<= 820px` al absorberse su idea principal como subtítulo `.peek-subtitle` en `#catalogo-peek`.
3. **`#catalogo-peek` (4 familias):** **grid `2×2` compacto** en móvil (`aspect-ratio: 4/3`, sin `.peek-controls`).
4. **`#catalogo` (17 líneas, 232 medidas: 82 stock / 150 pedido):** las 17 filas `.ledger-row` permanecen en HTML estático para SEO. En `<= 820px`, `.specimen-stage` deja de ser `sticky` (el tap ya abre `#product-drawer` en `<= 1060px`), y `js/app.js` muestra inicialmente los **8 productos `featured: true`** (cubriendo las 4 familias) con `.catalog-showing-note` y botón `.catalog-expand-btn` (`"Ver las 17 líneas (+9)"`). Búsqueda/filtros expanden automáticamente.
5. **`#personalizacion` (reordenada antes de `#medidas`):** tabs segmentados **`data-cust-tab="stock"` / `"custom"`** en `<= 820px` (ambos `[data-cust-panel]` visibles en escritorio y como fallback sin JS), chips en scroll-snap con contador `.carousel-counter` (`tabular-nums`) y lista de 3 pasos compacta sin cápsulas `01/02/03`.
6. **`#medidas` (Guía de medidas):** esquemas SVG técnicos en espresso/ámbar; en `<= 820px` se oculta la foto decorativa `.detail-photo` y los chips de ejemplo usan scroll-snap horizontal con contador `data-counter-for="diagram-examples"`.
7. **`#nosotros` (Fabricación e historia en Mos):** 3 tarjetas mate con sangrado lateral y contador `data-counter-for="night-metrics"`, vídeo real `#factory-video` (`media-015.mp4`, **ratio `9/16` a `max-height: 320px` sin recorte**), párrafo inicial visible + párrafos 2–6 dentro de **`<details open data-mobile-collapse>`** (colapsado vía JS en `<= 820px`), lema y foto de la nave (`media-111.jpg`).
8. **`#artes-graficas`:** en móvil, las 4 planchas CMYK se compactan en una tira horizontal de `34px` + copy breve + acceso al modal informativo.
9. **`#calidad`:** los 8 compromisos (sin badges `01..08`) y la firma de dirección viven dentro de **`<details open data-mobile-collapse>`** (colapsado en `<= 820px`, abierto en escritorio y sin JS).
10. **`#contacto`:** en móvil se priorizan 3 botones directos (`.contact-quick-actions`: Llamar, WhatsApp, Correo), horario en vivo (`#open-status`, `Europe/Madrid`) y mapa bajo demanda en `<details open data-mobile-collapse>`. En `#quote-form` quedan visibles los campos obligatorios + **`Teléfono (opcional)`**, mientras que `empresa`, `producto`, `medida` y `archivo` (hasta 8 MB) se agrupan en **`<details open data-mobile-collapse id="contacto-extras">`**, que se abre automáticamente desde `prefillQuoteForm()` y los presets de `#personalizacion`.
11. **Footer editorial (`.site-footer`) + páginas legales:** las 3 columnas (`Catálogo`, `Empresa`, `Contacto`) usan `<details open data-mobile-collapse>` en móvil; páginas independientes `aviso-legal.html`, `privacidad.html` y `cookies.html`.

---

## 7. Accesibilidad, SEO y Rendimiento

- Iconografía unificada con SVGs inline de **Lucide**.
- **Targets táctiles ≥ 44px** en navegación, búsqueda, tabs, chips, botones y acciones de drawer de producto/modal.
- **`100dvh` / `88dvh`** y `env(safe-area-inset-bottom)` en `.product-drawer`, `.drawer-footer` y `.modal-dialog` / `.modal-footer`.
- Respeto estricto a `prefers-reduced-motion: reduce` (incluye desactivar transiciones de auto-hide en `#glass-nav`).
- `mask` de desvanecimiento en carruseles encapsulado en `@supports (animation-timeline: scroll())`.
- Contadores `.carousel-counter` (`tabular-nums`) gestionados con un único listener `resize` compartido.
- SEO completo: HTML estático con las 17 referencias, `index, follow`, canonical, `hreflang`, Open Graph / Twitter Card, JSON-LD (`LocalBusiness`, `Organization`, `WebSite`, `WebPage`, `ItemList` de 17 productos, `VideoObject`, `BreadcrumbList`), `sitemap.xml`, `robots.txt` y `site.webmanifest`.
