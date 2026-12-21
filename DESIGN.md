# DESIGN.md — Grafypack (Identidad Visual y Sistema de Diseño Web)

## 1. Concepto Creativo: *«Taller de Papel Kraft & Precisión Gráfica»*

Grafypack une dos mundos concretos desde 2002 en Mos (Pontevedra):
1. **La calidez táctil del papel kraft y el cartón** para panaderías, pastelerías, pizzerías y comercios de alimentación (kraft natural, blanco, bolsas con ventana, cajas de roscón y pizza).
2. **La precisión editorial y técnica de las artes gráficas** (medidas exactas en centímetros, fuelle lateral, impresión personalizada a 1–3 tintas, marcas CMYK en la sección de artes gráficas).

La página abre con una **ilustración transversal de la fábrica** en tonos cálidos que se funde con un cielo color papel crema, acompañada de una **barra flotante translúcida adaptativa** (*light/dark*), puntos de inspección tranquilos con tarjetas de vidrio espresso y un recorrido que alterna papel claro, arena kraft, blanco puro y espresso oscuro con matriz de puntos ámbar.

---

## 2. Sistema de Color (Paleta Kraft, Espresso & Papel Cálido)

### Superficies y Papel (Fondos)
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--paper` | `#FBF7F1` | Cielo inferior del hero, declaración iluminada, política de calidad y páginas legales. |
| `--paper-white` | `#FFFFFF` | Catálogo interactivo de 17 líneas, personalización y hoja elevada del formulario. |
| `--paper-kraft` | `#F0E8DB` | Guía de medidas, fondo de familias y columna de contacto. |
| `--obsidian` | `#1B1613` | Sala de fabricación/vídeo con matriz de puntos ámbar, artes gráficas, firma de dirección y footer. |
| `--blueprint` | `#1B1613` | Plano técnico interactivo de medidas con trazos ámbar `#E3A857`. |

### Tintas y Acentos
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--ink` | `#211914` | Títulos y texto principal. |
| `--ink-soft` | `#57483D` | Párrafos y descripciones. |
| `--ink-muted` | `#6A584A` | Metadatos y etiquetas técnicas (contraste WCAG AA). |
| `--accent` | `#734C29` | Enlaces y textos de acento sobre fondos claros (WCAG AA >= 6.7:1). |
| `--accent-btn` | `#8F6238` | Botones primarios, puntos de la fábrica y barra superior (> 5.1:1 con blanco). |
| `--accent-deep` | `#7A5636` | Cláusula destacada del titular en el hero y hover de puntos. |
| `--accent-vivid` | `#B07F4B` | Pestañas activas y filetes. |
| `--accent-bright` | `#E3A857` | Acentos luminosos sobre fondos oscuros `#1B1613` (iconos, cifras, trazos de plano). |
| `--stock` | `#1F5B42` | Indicador «Habitualmente en stock». |
| `--order` | `#8A4F0B` | Indicador «Bajo pedido». |

### Franja Superior, Inferior y Progreso (4 tonos cálidos)
`linear-gradient(90deg, #C79A6B 0% 25%, #8F6238 25% 50%, #2F5D46 50% 75%, #211914 75% 100%)`

### Planchas Offset CMYK (Sección *Artes gráficas*)
- `--cmyk-c`: `#009FE3` · `--cmyk-m`: `#E4097F` · `--cmyk-y`: `#F7DF00` · `--cmyk-k`: `#211914`

---

## 3. Tipografía

Cargada vía Google Fonts:
- **Display / Titulares**: `Geist` (`400`, `500`, `600`, `700`) — geométrica, nítida y moderna.
- **Cuerpo / UI**: `Figtree` (`400`, `500`, `600`, `700`).
- **Técnica / Medidas**: `JetBrains Mono` (`400`, `500`) con `font-variant-numeric: tabular-nums`.

---

## 4. Arquitectura de Navegación y Secciones

1. **Navegación adaptativa (`#glass-nav`)**:
   - **Escritorio (`> 820px`)**: única barra flotante tipo píldora con efecto vidrio esmerilado que cambia a modo oscuro al cruzar `#nosotros`, `#artes-graficas` y el footer, e incluye barra inferior de progreso de lectura de 4 tonos.
   - **Móvil (`<= 820px`)**: barra superior mínima (solo logo + botón de llamada) y **único menú móvil** mediante la barra inferior (`Inicio`, `Catálogo`, `Presupuesto`, `Menú`) que abre el cajón lateral deslizable.
2. **Hero ilustrado con scroll coreografiado (`#inicio`)**:
   - Ilustración `assets/media/landing_img.webp` (`2720×1536`, 431 KB) integrada con máscara suave en cielo crema.
   - Titulares cruzados al hacer scroll + 4 puntos discretos kraft (sin anillos pulsantes) con tarjetas de vidrio espresso y enlaces directos a cada sección.
3. **Declaración editorial iluminada**: 3 líneas que se encienden progresivamente al leer.
4. **Vista previa de las 4 familias (`#catalogo-peek`)**: accesos rápidos con filtro automático hacia `#catalogo`.
5. **Catálogo interactivo completo (`#catalogo`)**: 17 líneas, 232 medidas (82 en stock / 150 bajo pedido), pre-renderizado estático para SEO, filtros por familia, «Más solicitados», buscador instantáneo, vista previa lateral y cajón de ficha con galería y selección de medida.
6. **Guía de medidas (`#medidas`)**: esquemas SVG técnicos en espresso/ámbar con saltos directos al formulario.
7. **Fabricación e historia en Mos (`#nosotros`)**: 3 tarjetas de vidrio (`2002`, `232`, `CMYK`), vídeo real en autoplay silencioso (`media-015.mp4`), historia de Guillermo y Gonzalo, lema y fotografía de la nave (`media-111.jpg`).
8. **Liso vs. Personalizado (`#personalizacion`)**: comparativa visual, referencias personalizables y proceso en 3 pasos.
9. **Artes gráficas (`#artes-graficas`)**: 4 planchas CMYK flotantes y modal informativo.
10. **Política de calidad (`#calidad`)**: 8 compromisos oficiales y banda de dirección.
11. **Contacto y presupuesto (`#contacto`)**: teléfono/WhatsApp/correo, horario en vivo (`Europe/Madrid`), mapa Google Maps bajo demanda y formulario validado con adjunto hasta 8 MB.
12. **Footer editorial + páginas legales independientes**: `aviso-legal.html`, `privacidad.html` y `cookies.html`.

---

## 5. Accesibilidad, SEO y Rendimiento

- Iconografía unificada con SVGs inline oficiales de **Lucide**.
- Respeto estricto a `prefers-reduced-motion: reduce`.
- Contraste WCAG AA en textos, botones, planos y tarjetas de vidrio.
- SEO completo: `index, follow`, canonical, `hreflang`, Open Graph / Twitter Card, JSON-LD (`LocalBusiness`, `Organization`, `WebSite`, `WebPage`, `ItemList` de 17 productos, `VideoObject`, `BreadcrumbList`), `sitemap.xml`, `robots.txt` y `site.webmanifest`.
