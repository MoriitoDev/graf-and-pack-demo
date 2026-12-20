# DESIGN.md — Graf & Pack (Identidad Visual y Sistema de Diseño Web)

## 1. Concepto Creativo: *«Taller de Papel & Precisión Gráfica»*

Graf & Pack une dos mundos muy concretos desde 2002 en Mos (Pontevedra):
1. **La calidez táctil del papel y el cartón** para panaderías, pastelerías, pizzerías y comercios de alimentación (kraft natural, algodón blanco, bolsas con ventana, cajas de roscón y pizza).
2. **La precisión técnica de las artes gráficas** (medidas exactas en centímetros, fuelle lateral, impresión personalizada, marcas de registro CMYK).

El nuevo diseño abandona la estética de plantilla corporativa plana y propone una dirección **editorial-industrial contemporánea**: superficies cálidas inspiradas en papel sin blanquear, fotografía de producto protagonista sobre lienzos limpios, tipografía expresiva con personalidad de imprenta moderna y datos técnicos (medidas, stock, horarios) presentados con precisión monoespaciada.

---

## 2. Principios de Diseño

1. **Tactilidad sin ruido**: Fondos cálidos color papel algodón (`#FAF8F4`) y avena (`#F2EFE9`) en lugar de grises fríos; sombras suaves y bordes finos de 1px que evocan pliegues y gramajes de cartón.
2. **El producto manda**: Todas las fotografías reales del catálogo (extraídas del sitio de referencia) se presentan en marcos limpios con relación de aspecto cuidada, sin textos encima que tapen el envase y con galerías rápidas para inspeccionar detalles.
3. **Precisión B2B sin fricción**: Quien compra envases necesita ver **medidas (`ancho + fuelle × alto`)**, **disponibilidad (*Habitualmente en stock* vs. *Bajo pedido*)** y **pedir presupuesto en dos clics**. Cada medida es interactiva y permite pre-rellenar la solicitud de presupuesto.
4. **Firma gráfica CMYK con moderación**: Las cuatro tintas del logotipo (`C`, `M`, `Y`, `K`) dejan de ser bloques pesados y pasan a ser **micro-detalles de registro de imprenta** (filetes de 2px, marcas de corte sutiles, acentos en personalización y colofón del footer).
5. **Cercanía real de Mos (Pontevedra)**: Teléfono (`986 473 448`), WhatsApp, correo (`pedidos@grafypack.com`) y horario (`Lunes a viernes, de 7:00 a 15:00`) siempre accesibles, junto al vídeo real de fabricación en la nave y la historia de Guillermo y Gonzalo.

---

## 3. Sistema de Color (Alternancia Cromática de Imprenta)

Cada sección cambia intencionalmente de plano tonal para que el recorrido se sienta como pasar las páginas de un muestrario de papel real, evitando fondos beige monótonos:

### Superficies y Papel (Fondos)
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--paper` | `#F8F6F2` | Apertura editorial y Política de Calidad (galería cálida luminosa). |
| `--paper-white` | `#FFFFFF` | Catálogo de 17 líneas, Personalización y hoja elevada de formulario (las fotos kraft destacan con máxima nitidez). |
| `--paper-kraft` | `#E8E5DF` | Guía de medidas y columna de contacto (lino piedra / papel reciclado para que el kraft marrón y el pan destaquen). |
| `--blueprint` | `#112A3D` | Tarjeta de plano técnico en *Guía de medidas* (azul tinta de imprenta en contraste frío/cálido con las fotos kraft). |
| `--obsidian` | `#0F0E0C` | Sala oscura de fabricación/vídeo, póster CMYK de Artes Gráficas, firma de la Dirección y footer editorial. |

### Tintas y Tipografía
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--ink` | `#12110F` | Títulos y texto principal (ratio > 16:1 sobre `--paper` y `--paper-white`). |
| `--ink-soft` | `#4A443D` | Párrafos descriptivos y subtítulos. |
| `--ink-muted` | `#5C554C` | Metadatos, etiquetas técnicas y pies de foto (>= 5.1:1 en todos los fondos claros). |
| `--rule` | `rgba(18,17,15,0.12)` | Líneas finas de índice y divisores suaves. |
| `--rule-strong` | `rgba(18,17,15,0.24)` | Cabeceras de tabla, bordes de inputs y estados activos. |

### Acentos de Marca y Estado
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--accent` | `#006EA3` | Cian CMYK accesible (contraste > 5.7:1 con blanco y > 5.0:1 sobre `#E6F5FC`) para titular, botones, enlaces y focos. |
| `--accent-vivid` | `#009FE3` | Cian exacto de la franja y el logotipo para pestañas activas, bordes y barra de scroll. |
| `--accent-bright` | `#4AC5F5` | Filete y acento cian luminoso sobre fondos oscuros `#0F0E0C` y plano técnico `#0B2230`. |
| `--accent-hover` | `#005A86` | Hover de botones primarios. |
| `--accent-soft` | `#E6F5FC` | Lavado suave cian para la fila seleccionada y banner de medida elegida. |
| `--error` | `#B3261E` | Exclusivo para mensajes de validación de formulario. |
| `--stock` | `#16653E` | Indicador «Habitualmente en stock». |
| `--order` | `#8C4E08` | Indicador «Bajo pedido». |

### Planchas Offset CMYK (Identidad Gráfica)
- `--cmyk-c`: `#009FE3` (Cian)
- `--cmyk-m`: `#E4097F` (Magenta)
- `--cmyk-y`: `#F7DF00` (Amarillo)
- `--cmyk-k`: `#191816` (Negro)
- Uso: filete superior y del footer de `4px`, barra sutil de progreso de lectura y **póster a pantalla completa** en *Artes gráficas · Próximamente* con 4 planchas offset interactivas que se elevan al pasar el cursor.

---

## 4. Tipografía

Importada vía Google Fonts (con fallbacks del sistema limpios):
- **Display / Titulares**: `Bricolage Grotesque` (pesos `500`, `600`, `700`) — moderna, cálida, con carácter editorial e inspiración tipográfica contemporánea.
  - `H1` Hero: `clamp(2.4rem, 4.8vw, 4.25rem)`, `line-height: 1.04`, `letter-spacing: -0.03em`.
  - `H2` Sección: `clamp(1.75rem, 3vw, 2.75rem)`, `line-height: 1.1`, `letter-spacing: -0.025em`.
  - `H3` Tarjeta/Bloque: `1.2rem – 1.45rem`, `line-height: 1.25`.
- **Cuerpo / UI**: `Inter` (pesos `400`, `500`, `600`) — lectura impecable en descripciones, navegación y formularios (`1rem / 1.6`).
- **Técnica / Medidas**: `JetBrains Mono` (pesos `400`, `500`) — con `font-variant-numeric: tabular-nums` para:
  - Medidas de bolsas y cajas (`18 + 8 × 35 cm`, `24 × 24 × 4 cm`).
  - Contadores de opciones (`30 medidas`, `2002`, `+20 años`).
  - Teléfono (`986 473 448`), horarios (`07:00 – 15:00`) y etiquetas eyebrow (`CATÁLOGO · 01`).

---

## 5. Layout, Espaciado y Geometría

- **Ancho máximo del contenedor**: `1280px` con padding lateral fluido `clamp(1.25rem, 4vw, 3rem)`.
- **Ritmo vertical generoso**: `clamp(4rem, 7vw, 6.5rem)` entre secciones principales.
- **Radios de borde (geometría de cartón troquelado)**:
  - Tarjetas y bloques: `16px` (`--radius-lg`)
  - Contenedores destacados / Bento: `24px` (`--radius-xl`)
  - Botones y chips: `10px` (`--radius-md`) o píldora (`999px`) exclusivamente para tags de filtro y badges de estado.
- **Elevación sutil**:
  - Por defecto, jerarquía mediante contraste de fondo + borde de 1px (`--border-hairline`).
  - En hover de tarjetas y modales: sombra difusa cálida `0 18px 40px -16px rgba(22, 22, 20, 0.12)` + ligero desplazamiento `translateY(-3px)`.

---

## 6. Arquitectura de Componentes y Secciones (Diseño Reimaginado)

1. **Barra de utilidad + Cabecera fija translúcida**:
   - Franja superior sobria con horario (`Lunes a viernes, de 7:00 a 15:00`), ubicación (`Mos, Pontevedra`), teléfono clicable y email.
   - Navbar limpia con el logotipo real de Graf & Pack, enlaces directos (`Catálogo`, `Personalización`, `Nosotros`, `Calidad`, `Contacto`), botón de **Artes gráficas (Próximamente)** y CTA principal `Solicitar presupuesto`.
2. **Hero Editorial Asimétrico + Bento Showcase**:
   - Columna izquierda: eyebrow con punto de estado/año (`Desde 2002 · Mos, Pontevedra`), titular contundente, propuesta de valor directa, dos CTAs (`Explorar catálogo`, `Solicitar presupuesto`) y tres métricas limpias.
   - Columna derecha: composición Bento interactiva con fotografías reales de las 4 familias (bolsas de papel, cajas de cartón, discos/bases, bobinas/resmas) que filtran y llevan directamente a cada familia al hacer clic.
3. **Explorador de Catálogo Interactivo (17 productos completos)**:
   - Pestañas de familia (*Todos*, *Bolsas de papel*, *Cajas de cartón*, *Discos y bases*, *Resmas y bobinas*) + buscador instantáneo por nombre, uso o medida.
   - Tarjetas de producto limpias con foto 4:3, familia, título, resumen, contador monoespaciado de medidas y doble acción: **Ver ficha y medidas** (abre un **Drawer/Modal técnico** con galería de imágenes del producto, usos recomendados y chips de medidas divididos en *Habitualmente en stock* y *Bajo pedido*) y **Presupuesto**.
   - Al hacer clic en cualquier medida dentro de la ficha, el usuario puede pulsar **«Pedir presupuesto de esta medida»**, que cierra el drawer, baja al formulario y pre-rellena el producto y la medida exacta.
4. **Banda Oscura de Fabricación y Trayectoria (`#161614`)**:
   - Vídeo vertical real de la fabricación de bolsas kraft en Mos (`gpimg:15` + póster `gpimg:16`) enmarcado con elegancia junto a la historia de **Guillermo Paz Prieto y Gonzalo Cariño Vázquez**, la foto real de las instalaciones en Mos (`gpimg:110`), cifras clave (`2002`, `+20 años`, `Mos, Pontevedra`) y los 3 pilares de trabajo (*Trato cercano*, *Atención personalizada*, *Soluciones prácticas*).
5. **Estudio de Personalización (Impresión con tu marca)**:
   - Estética inspirada en hoja de imprenta con sutiles marcas de registro CMYK.
   - Proceso visual en 3 pasos, formatos aceptados (`PDF`, `AI`, `EPS`, `JPG`, `PNG`, `WEBP`) y selección visual de productos personalizables.
6. **Política de Calidad (8 compromisos)**:
   - Retícula arquitectónica numerada (`01` a `08`) con los 8 compromisos oficiales de la Dirección de Graf & Pack, destacando el cumplimiento de normativa para materiales en contacto con alimentos y la apuesta por envases de papel y cartón.
7. **Hub de Presupuesto y Contacto + Mapa bajo demanda**:
   - Layout en dos columnas: formulario inteligente (con selector de tipo de consulta, producto de interés, zona visual para adjuntar diseño hasta 8 MB, aviso RGPD de *Guillermo y Gonzalo Soluciones Gráficas, S.L.*, validación y estado de confirmación en demo) a la izquierda; tarjeta de contacto directo (Teléfono, WhatsApp, Email, Dirección, Horario y botón **Mostrar mapa** respetuoso con cookies + enlace *Cómo llegar*) a la derecha.
8. **Footer Editorial + Modales Legales**:
   - Filete CMYK superior de 2px, logotipo versión clara/oscura, accesos rápidos al catálogo, datos de contacto y apertura limpia de **Aviso Legal**, **Política de Privacidad** y **Política de Cookies** en modales legibles sin perder el contexto.

---

## 7. Accesibilidad y Rendimiento

- Contraste mínimo **WCAG AA** en todos los textos y botones.
- Navegación completa por teclado (`:focus-visible` nítido en rojo marca), `aria-label`, `aria-expanded`, `role="dialog"` con cierre por `Escape` en drawers/modales y enlace «Saltar al contenido».
- Todas las imágenes y el vídeo extraídos del HTML de referencia a archivos locales (`assets/media/`) con `loading="lazy"` y `decoding="async"` para carga instantánea y código mantenible.
- Respeto a `prefers-reduced-motion: reduce`.
