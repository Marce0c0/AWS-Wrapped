# 02 — Diseño Anti-AI-Slop, Coreografía de Animaciones y Arquitectura Responsive (360px a 4K)
**Archivo:** `docs/02_DISENO_ANTI_SLOP_ANIMACIONES_Y_RESPONSIVE.md`  
**Versión:** 2.0 (Definitiva)  
**Proyecto:** AWS Cloud Wrapped 2026 — AWS User Group Cochabamba  
**Stack Visual:** React + TypeScript + Tailwind CSS + `framer-motion` + `lucide-react` + `html-to-image` + `qrcode`  
**Objetivo del documento:** Especificar al milímetro la dirección de arte anti-AI-slop, las físicas de animación, el comportamiento responsive desde celulares compactos (`360px`) hasta monitores `4K`, la ergonomía táctil tipo Stories y el motor blindado de exportación de imágenes `9:16` y `4:5` para Instagram Stories, WhatsApp Status y LinkedIn.

---

## 1. Manifiesto Visual Anti-AI-Slop (Reglas Obligatorias de UI)

El 90% de las webapps generadas con IA se delatan en medio segundo por los mismos clichés. En este proyecto quedan **técnicamente prohibidos**:

### Lista Negra (Qué NO puede existir en el código)
1. **Cero gradientes "cyberpunk SaaS":** Prohibidos fondos morado-azul-cian (`from-purple-600 via-indigo-600 to-cyan-500`) y esferas difuminadas genéricas flotando sin propósito.
2. **Cero tarjetas repetitivas:** No uses el mismo contenedor `rounded-2xl bg-white/10 p-6` en los 6 slides. Cada slide tiene una **metáfora visual propia** (alerta de consola, trazado de red, carta coleccionable metálica, expediente de meme, terminal de comandos, recibo térmico).
3. **Cero sombras pesadas sucias:** Nada de `shadow-2xl shadow-orange-500/50` chorreando brillo por toda la pantalla. La luz se usa con precisión quirúrgica: bordes `1px` especulares (*hairlines*) y reflejos sutiles controlados por ángulo.
4. **Cero animaciones "gelatinosas":** Nada de rebotes exagerados (`bounce: 0.8`) ni duraciones lentas de `1.5s` que hagan sentir la app pesada. Las animaciones son **rápidas, táctiles, con peso físico y precisión de instrumento**.
5. **Cero texto minúsculo ilegible en mobile:** Ningún dato relevante baja de `13px`; los titulares usan escala fluida `clamp()` para llenar el encuadre con presencia editorial.

### Identidad Visual: "AWS Telemetry × Editorial Poster × Liquid Glass"
La mezcla que hace único este Wrapped:
- **Superficie base táctil:** Fondo tinta azul-violeta plano `#0C0D24` (el tono de re:Invent 2026, sin degradado) con una malla de puntos micro-técnica (`1px` cada `24px` al 4.5% de opacidad) + una capa fija de grano SVG (`feTurbulence`) al `2.8%` de opacidad. Eso elimina el aspecto "plástico digital".
- **Liquid Glass calibrado:** Paneles translúcidos oscuros con borde superior más iluminado que el inferior (simulando refracción real de vidrio sobre un entorno oscuro), nunca vidrio blanco lechoso.
- **Bloques de construcción re:Invent 2026:** Toda la nota de color sale de cuadrados planos con una sola forma negra (punto, mancuerna, trébol, trío, arco, medias lunas) en la paleta `--blk-*`: naranja, rosa, azul, lima, violeta, celeste, rojo y arena. Se usan como franja de marca (landing, recibo y safe zones de los PNG), en las barras de progreso y en los stats del PNG 9:16. Nunca como degradado.
- **Logo oficial del User Group:** `UGBadge` (PNG transparente de `public/brand/`: `ug-logo.png` completo y `ug-hex.png` solo hexágono) en landing, recibo y PNG exportables; `ug-hex.png` también como favicon.
- **Jerarquía tipográfica de contraste alto:** Titulares condensados e impactantes (`Space Grotesk`, pesos `600–700`, `letter-spacing: -0.04em`) enfrentados a telemetría exacta en `JetBrains Mono` (`font-variant-numeric: tabular-nums`).

---

## 2. Tokens de Diseño (`src/styles/tokens.css`)

Importar este archivo antes de Tailwind para garantizar consistencia exacta entre la interfaz interactiva y las tarjetas exportables.

```css
:root {
  /* === Superficies Base === */
  --bg-obsidian: #0C0D24;
  --bg-squid-ink: #171A3A;
  --bg-console-panel: rgba(23, 26, 58, 0.62);
  --bg-glass-elevated: rgba(30, 34, 72, 0.72);

  /* === Bloques re:Invent 2026: color plano + una forma negra === */
  --blk-orange: #FF9900;
  --blk-pink: #FF6EB4;
  --blk-blue: #4763FF;
  --blk-sky: #6CCBFF;
  --blk-lime: #C8F031;
  --blk-purple: #9B6BFF;
  --blk-red: #FF5638;
  --blk-tan: #EBCDA5;
  --blk-ink: #0A0A14;

  /* === Acentos Semánticos AWS === */
  --aws-orange: #FF9900;
  --aws-orange-soft: rgba(255, 153, 0, 0.16);
  --status-ok: #22C55E;
  --status-alert: #EF4444;
  --status-glacier: #38BDF8;
  --status-amber: #F59E0B;

  /* === Tipografía === */
  --text-primary: #F8FAFC;
  --text-secondary: #94A3B8;
  --text-muted: #64748B;

  /* === Bordes Liquid Glass (Refracción direccional) === */
  --glass-border: rgba(255, 255, 255, 0.09);
  --glass-highlight-top: rgba(255, 255, 255, 0.20);
  --glass-shadow-inner: inset 0 1px 0 0 rgba(255, 255, 255, 0.14),
                        inset 0 -1px 0 0 rgba(0, 0, 0, 0.35);

  /* === Tipografía Fluida (360px -> 440px stage) === */
  --text-hero: clamp(2rem, 8.5vw, 3.1rem);
  --text-metric-xl: clamp(3.25rem, 15vw, 5.25rem);
  --text-slide-title: clamp(1.5rem, 6.2vw, 2.25rem);
  --text-body: clamp(0.875rem, 3.6vw, 1rem);
  --text-mono-xs: clamp(0.6875rem, 2.8vw, 0.75rem);

  /* === Safe Areas Mobile === */
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);

  /* === Acento dinámico del slide actual === */
  --slide-accent: #FF9900;
}

/* Malla micro-técnica de fondo */
.console-dot-grid {
  background-color: var(--bg-obsidian);
  background-image: radial-gradient(rgba(248, 250, 252, 0.045) 1px, transparent 1px);
  background-size: 24px 24px;
}

/* Receta reutilizable Liquid Glass */
.liquid-glass {
  background: linear-gradient(
    165deg,
    rgba(255, 255, 255, 0.07) 0%,
    rgba(17, 24, 39, 0.58) 45%,
    rgba(7, 10, 15, 0.78) 100%
  );
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow-inner), 0 18px 40px -18px rgba(0, 0, 0, 0.75);
}

/* Overlay táctil de grano cinematográfico (0 impacto en clicks) */
.film-grain {
  pointer-events: none;
  position: fixed;
  inset: 0;
  z-index: 50;
  opacity: 0.028;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* Barra de progreso CSS pura para Stories (0 re-renders en React) */
@keyframes story-progress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}
```

### Paleta Dinámica Controlada por Arquetipo (`--slide-accent`)
Cada slide actualiza suavemente una sola variable CSS `--slide-accent` (transición de `600ms`) para teñir un foco radial sutil (`opacity: 0.14`) en la parte superior del escenario, manteniendo siempre contraste WCAG AA:

| Arquetipo | Color `--slide-accent` | Carácter visual |
| :--- | :---: | :--- |
| `root_account` | `#F59E0B` | Oro / Ámbar consola raíz |
| `ec2_reserved` | `#FF9900` | Naranja AWS clásico |
| `lambda_cold_start` | `#FB7185` | Coral alerta timeout |
| `s3_glacier` | `#38BDF8` | Azul hielo archivo frío |
| `spot_instance` | `#A3E635` | Lima volt relámpago |
| `cloudfront_edge` | `#2DD4BF` | Teal baja latencia |
| `fresh_iam` | `#22C55E` | Verde terminal nuevo acceso |
| `auto_scaling` | `#F97316` | Naranja dinámico |
| `cloudwatch_lurker` | `#94A3B8` | Acero radar silencioso |

---

## 3. Arquitectura Responsive Total (De `360px` a `4K`)

Un Wrapped fracasa en dos extremos: cuando se corta el botón inferior en un celular chico (`360×640` / iPhone SE) y cuando se estira ridículamente en un monitor `1920×1080` o `4K`. Esta arquitectura resuelve ambos con un **Stage Adaptativo Inteligente**.

### Matriz de Breakpoints y Comportamiento

| Rango de Pantalla | Dispositivos típicos | Layout del Escenario (`<StoryViewport />`) | Reglas de Densidad y Controles |
| :--- | :--- | :--- | :--- |
| **Compact Mobile** (`w < 380px` o `h < 700px`) | iPhone SE, Android compacto, WebView WhatsApp con barras amplias | Full-bleed `100vw × 100dvh`, `padding-inline: 16px` | Modo `compact`: reduce paddings verticales (`gap-3`), limita altura máxima de la imagen del meme a `32dvh`, garantiza que los 6 slides quepan **sin scroll vertical interno**. |
| **Standard & Large Mobile** (`380px – 639px`) | iPhone 15/16/16 Plus, Galaxy S24/A55, Pixel | Full-bleed `100vw × 100dvh`, `padding-inline: 20px` | Experiencia nativa 1:1 estilo Instagram/Spotify. Safe areas exactas arriba y abajo (`calc(12px + var(--safe-top))`). |
| **Tablet Vertical / Horizontal** (`640px – 1023px`) | iPad, Galaxy Tab | Escenario centrado `width: min(440px, 90vw)`, `height: min(860px, 92dvh)`, bordes `rounded-[28px]` | Fondo ambiental reactivo al `--slide-accent`, botones laterales flotantes `<` y `>` fuera de la tarjeta para tocar cómodo sin tapar el contenido. |
| **Desktop & Ultrawide / 4K** (`>= 1024px`) | Laptops 13"/15", Monitores 1440p / 4K | **Cinema Stage de 3 columnas:** Escenario central vertical (`width: clamp(390px, 46dvh, 450px)`, `height: min(90dvh, 860px)`), HUD técnico discreto a los lados | **Columna Izquierda (`>= 1280px`):** Indicador minimalista `BO-COCHA-1`, nombre del slide actual y atajos de teclado (`←`, `→`, `ESPACIO`). **Columna Derecha (`>= 1280px`):** Botones directos de navegación y acceso rápido a `Descargar PNG` en el Slide 6. En `4K` jamás se deforma ni queda texto microscópico. |

### Regla de Oro anti-cortes en Mobile (`100dvh` + Flex Grid de 3 Bandas)
Nunca uses `position: absolute` para los elementos internos de un slide (eso hace que se encimen en pantallas bajas). Cada slide vive en **3 bandas verticales** dentro de `min-h-0 h-[100dvh] flex flex-col`:

1. **Banda 1 — HUD Superior (`shrink-0`):** `padding-top: calc(12px + var(--safe-top))`. Barras segmentadas de progreso, tag monoespaciado del slide (`03 // ARQUETIPO`) y botón discreto de cerrar/volver.
2. **Banda 2 — Contenido Héroe (`flex-1 min-h-0 flex flex-col justify-center`):** Contadores gigantes, Carta de Poder o Marco del Meme. Toda imagen lleva `max-h-[36dvh]` (`32dvh` en pantallas bajas) con `object-contain` o `object-cover` para nunca empujar el footer fuera del viewport.
3. **Banda 3 — Footer / Acción (`shrink-0`):** `padding-bottom: calc(16px + var(--safe-bottom))`. Micro-copy, `userArn` o botones CTA marcados con `data-no-story-nav="true"`.

---

## 4. Coreografía de Animaciones Asombrosas (`framer-motion`)

Todas las animaciones se ejecutan **exclusivamente en GPU** (`transform`, `opacity`, `clip-path`, `filter` controlado) para sostener **60fps constantes** incluso en celulares Android de gama media/baja.

### A. Constantes de Física (`src/lib/motion.ts`)

```ts
export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const; // Frenado cinematográfico limpio
export const EASE_SNAP = [0.16, 1, 0.3, 1] as const;       // Entrada de consola instantánea

export const SPRING_HEAVY = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 28,
  mass: 1.1,
};

export const SPRING_STAMP = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 22,
  mass: 0.75,
};

export const SPRING_TILT = {
  stiffness: 220,
  damping: 20,
};
```

### B. Guion Animado Pantalla por Pantalla

#### Pantalla 0 — Landing + Login Email OTP
- **Entrada:** La línea superior (`AWS USER GROUP COCHABAMBA // 2026`) se revela de izquierda a derecha mediante `clip-path` (`0.35s`).
- **Titular:** Cada palabra sube `24px` desde detrás de una máscara (`overflow-hidden`) con *stagger* de `65ms` (`EASE_EDITORIAL`).
- **Transición Correo -> Código OTP:** Sin recarga ni salto; el campo de correo se colapsa con `layout` de `framer-motion` y despliega 6 casillas individuales de código OTP que se iluminan en `#FF9900` al completar cada dígito, con auto-submit en el 6to dígito y *micro-shake* horizontal (`x: [-6, 6, -4, 4, 0]`) si el código es incorrecto.
- **Estado de Límite Diario (Amplify OTP integrado):** Si el servicio devuelve límite diario alcanzado (~100 correos/día UTC), muestra una tarjeta inline serena con tono de comunidad: *"Reventamos el Free Tier de correos de hoy (demasiados builders en Cocha). Vuelve a intentar después de las 20:00."* (la hora sale de `utcResetLocalTimeLabel`).

#### Slide 1 — La Factura (`AWS Billing Alert` — El Giro Dramático)
*Duración del auto-avance: `7.5s`*
1. **`0.0s – 1.1s` (Tensión):** El borde superior parpadea en rojo `--status-alert`. Aparece el banner `[CRITICAL] AWS BILLING ALERT — 2026` mientras un contador (`tabular-nums`) corre hacia arriba (`$12.40 -> $189.90 -> $420.00`).
2. **`1.1s – 1.5s` (El Remate):** El contador frena de golpe, se tacha con un flash limpio y colapsa a **`$0.00 USD`** mientras la atmósfera cambia a verde terminal (`#22C55E`) con el badge `FREE TIER COMUNITARIO`.
3. **`1.6s+` (Telemetría de apoyo):** Entran escalonados `attendedCount` eventos, `daysInCloud` días y `freeTierSavedBs` ahorrados en Bolivianos.

#### Slide 2 — Tu Primer Deploy y Pico de Tráfico (Timeline Trazado)
*Duración: `7.5s`*
1. Una línea vertical SVG (`pathLength: 0 -> 1`, `0.7s`) se dibuja hacia abajo conectando dos nodos luminosos.
2. **Nodo 1 (`FIRST DEPLOY`):** Se expande con pulso radial mostrando `firstDeployEvent`.
3. **Nodo 2 (`PEAK TRAFFIC`):** Resalta `peakMonth` con un mini-gráfico de barras verticales minimalistas (`scaleY: 0 -> 1`) donde solo brilla en `#FF9900` la barra de su mes pico junto a `signatureEvent`.

#### Slide 3 — Reveal de la "Carta de Poder" (¿Qué Servicio AWS Eres?)
*Duración: `9.0s` — Clímax visual de la experiencia.*
1. **`0.0s – 0.6s` (Pre-reveal):** Línea de consola rápida: `ANALYZING TELEMETRY... MATCHING AWS SERVICE...`
2. **`0.6s – 1.2s` (Firma del Arquetipo):** Se ejecuta la animación única según `archetype.id` (tabla abajo).
3. **La Carta Interactiva (`<ArchetypePowerCard />`):**
   - **3D Tilt + Brillo Foil Metálico:** En desktop sigue el puntero (`useMotionValue` + `useTransform`); en celular responde suavemente al toque/arrastre sobre la carta (con soporte opcional a giroscopio y fallback táctil), desplazando un haz especular diagonal (`linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.18) 50%, transparent 65%)`).
   - **Barras de Poder RPG (`UPTIME`, `HYPE`, `NETWORKING`):** Se llenan progresivamente (`scaleX: 0 -> valor/100`) con `stagger: 0.12s` y valor numérico en `JetBrains Mono`.

**Implementación exacta de las 9 Firmas de Reveal (GPU puro, cero librerías extra):**

| Arquetipo | Coreografía exacta del Reveal |
| :--- | :--- |
| `root_account` | Flash rojo `120ms` + texto `ROOT ACCESS` que se consolida en borde dorado metálico con `SPRING_HEAVY`. |
| `ec2_reserved` | 3 barras de CPU suben en cascada y la carta cae desde `scale: 1.12 -> 1` con impacto seco. |
| `lambda_cold_start` | Loader circular se traba en `98%` durante `450ms`, dispara texto `504 TIMEOUT` (glitch de 2 frames en `translateX`) y rebota revelando la carta. |
| `s3_glacier` | La carta arranca con `filter: blur(14px) brightness(1.3)` y overlay escarchado que se limpia de golpe (`0.55s`) al mostrarse `RESTORED`. |
| `spot_instance` | Entrada diagonal rápida (`x: 60, opacity: 0, skewX: -6 -> 0`) en `0.28s`. |
| `cloudfront_edge` | Dos anillos concéntricos SVG se expanden desde el centro (`scale: 0.4 -> 1.8, opacity: 0.5 -> 0`) mientras emerge la carta. |
| `fresh_iam` | Bloque monospace de 3 líneas (`AttachUserPolicy...`) que se pliega dentro del encabezado de la carta. |
| `auto_scaling` | Dos cartas fantasma detrás se abren a `-8deg` y `+8deg` (`x: ±24px`) y se fusionan detrás de la carta central. |
| `cloudwatch_lurker` | Línea de barrido horizontal estilo radar (`y: 0% -> 100%`) que revela la carta a su paso con `clip-path`. |

#### Slide 4 — Tu Meme Oficial del 2026 (`<PowerMemeFrame />`)
*Duración: `8.5s`*
1. El marco estilo expediente entra inclinado (`rotate: -2deg -> 0deg`, `y: 36 -> 0`, `SPRING_HEAVY`).
2. **`0.45s` (El Sello — *Stamp Slam*):** El sello (`504 TIMEOUT`, `99.9% UPTIME`, `RESTORED`) cae desde `scale: 2.4, opacity: 0, rotate: -18deg` hasta clavarse en la esquina superior derecha (`scale: 1, rotate: -8deg`, `SPRING_STAMP`), provocando un micro-retroceso de `2px` en el marco del meme.
3. Si aún no existe el archivo `.webp` en `/public/assets/memes/`, muestra un **placeholder editorial de expediente técnico** (nunca un icono roto de imagen del navegador).
4. Debajo aparece el caption personalizado y el botón discreto `Guardar este meme` (`data-no-story-nav="true"`).

#### Slide 5 — Ranking Comunitario + Predicción 2027
*Duración: `8.0s`*
1. **Número Héroe Cinético:** `Top X%` escala con conteo numérico rápido (`0 -> X`) en tipografía gigante `--text-metric-xl` con tracking ultra-apretado.
2. **Caja Terminal (`> forecast --year 2027`):** Efecto typewriter (`18ms` por carácter + cursor naranja parpadeante `_`) revelando `forecast2027`.

#### Slide 6 — El Recibo Cloud Final (Sin auto-avance)
*Queda fijo para leer y compartir.*
1. **Animación "Impresión Térmica":** La vista previa del recibo emerge hacia abajo desde una ranura fina iluminada en la parte superior (`clip-path: inset(0 0 100% 0)` -> `inset(0 0 0% 0)`, `0.75s`), con borde inferior dentado sutil.
2. **Botones táctiles (`data-no-story-nav="true"`):**
   - Primario (Naranja AWS): `Compartir en Stories / WhatsApp`.
   - Secundario (Liquid Glass): `Descargar PNG (9:16)`.

#### Flujo B — Pantalla 404
- **Entrada 404:** Breve corte de señal (`250ms`), badge rojo pulsante `HTTP 404 · INSTANCE NOT LAUNCHED`, `<PowerMemeFrame />` con `404-not-found.webp` y el sello `NO CHECK-IN` cayendo con `SPRING_STAMP`.

### C. Accesibilidad y Rendimiento (`prefers-reduced-motion`)
Envolver toda la app en `<MotionConfig reducedMotion="user">` de `framer-motion`. Si el usuario tiene desactivadas las animaciones en iOS/Android, todos los reveals degradan automáticamente a `fade` limpio de `200ms`.

---

## 5. Ergonomía de Navegación tipo Stories (Cero Bugs Táctiles)

1. **Zonas de Tap Inteligentes:**
   - Izquierda (`0% – 30%` del stage): Slide anterior.
   - Derecha (`30% – 100%` del stage): Slide siguiente.
   - **Escudo de elementos interactivos:** `onPointerUp` revisa `e.target.closest('button, a, input, [data-no-story-nav="true"]')`. Si coincide, **cancela** el cambio de slide.
2. **Long-Press para Pausar (Lectura / Captura):**
   - Si `onPointerDown` dura `> 180ms`, activa `isPaused = true`: congela la barra de progreso y baja el HUD superior a `opacity: 0.25`. Al soltar el dedo, solo reanuda y **NO** cambia de slide.
3. **Swipe Horizontal:**
   - Si `|deltaX| > 48px` y `|deltaX| > |deltaY|`, navega al slide anterior/siguiente.
4. **Barras de Progreso sin Re-renders:**
   - Animación CSS pura (`story-progress`) con `animationPlayState: isPaused ? 'paused' : 'running'` y `onAnimationEnd={goNext}`. Cero `setInterval`.
5. **Atajos de Teclado en Desktop:**
   - `ArrowRight` / `Enter`: siguiente slide · `ArrowLeft`: slide anterior · `Space`: pausar / reanudar.

---

## 6. Motor Blindado de Exportación y Compartir (IG Stories, WhatsApp y LinkedIn)

Diseñado para sobrevivir al entorno más hostil de la web móvil: **Safari iOS y los WebViews integrados de WhatsApp e Instagram**.

### A. Los 2 Formatos Exportables

1. **Formato 1 — Historia Completa `9:16` (`1080 × 1920 px`) — `<ShareableStoryCard />`**
   - Uso: Instagram Stories, WhatsApp Status, TikTok Photo y LinkedIn.
   - **Safe Zones exactas:**

| Zona vertical | Coordenadas `Y` | Altura | Qué va aquí |
| :--- | :---: | :---: | :--- |
| **Safe Zone Superior** | `0px – 220px` | `220px` | Vacío (solo textura base y foco sutil). Evita choque con avatar y barra superior de IG/WhatsApp. |
| **Bloque Central Seguro (`3:4`)** | `220px – 1660px` | `1440px` | Padding lateral `72px`. Contiene: Header `AWS UG Cocha 2026`, Carta de Poder + Emblema, Recibo de Stats (`EVENTOS`, `UPTIME`, `TOP %`, `$0.00`), línea de `forecast2027` y QR compacto. *Al medir `1080×1440`, el recorte automático de LinkedIn conserva el 100% del contenido visible.* |
| **Safe Zone Inferior** | `1660px – 1920px` | `260px` | Vacío (solo `userArn` discreto arriba de `1700px`). Evita choque con la caja "Responder" o botón "Tu historia". |

2. **Formato 2 — Meme Independiente `4:5` (`1080 × 1350 px`) — `<ShareableMemeCard />`**
   - Uso: Botón `Guardar este meme` del Slide 4 -> ideal para grupos de WhatsApp y posts en LinkedIn.
   - Incluye marco editorial oscuro, foto meme, sello estampado, caption con sus números reales y firma discreta (`AWS USER GROUP COCHABAMBA · 2026`).

### B. Blindaje Técnico contra Bugs de Safari iOS y WebViews

| Problema real en celulares | Solución obligatoria en `useShareCard.ts` |
| :--- | :--- |
| **Safari iOS exporta fuentes default o imágenes en blanco en el 1er intento** | 1. Ejecutar `await document.fonts.ready`.<br>2. Servir todos los logos, emblemas y memes desde `/public/assets/` en el **mismo dominio**.<br>3. Hacer un **warm-up render** silencioso en iOS (`await toPng(node)` descartado) seguido de `toBlob(node, { pixelRatio: 1, cacheBust: true })` sobre el nodo ya montado a `1080×1920`. |
| **`backdrop-filter: blur()` sale negro o transparente en `html-to-image`** | **PROHIBIDO** usar `backdrop-filter` dentro de `<ShareableStoryCard />` y `<ShareableMemeCard />`. Reemplazarlo por un gradiente translúcido pre-horneado (`rgba(17, 24, 39, 0.90)` + borde `1px solid rgba(255,255,255,0.14)`). |
| **El QR se rompe o sale borroso** | Generar el QR en cliente como **DataURL PNG** (`240×240`) con `qrcode` antes de capturar el nodo. |
| **WebView de WhatsApp / Instagram bloquea `navigator.share({ files })` y `<a download>`** | Aplicar la cascada de **3 niveles de fallback** abajo. |

### Cascada de 3 Niveles (`src/hooks/useShareCard.ts`)

```ts
export type ShareResult =
  | { method: 'native-share' }
  | { method: 'download'; previewUrl: string }
  | { method: 'manual-save-modal'; previewUrl: string }
  | { method: 'cancelled' };

function isRestrictiveInAppWebView(): boolean {
  const ua = navigator.userAgent || '';
  return /Instagram|FBAN|FBAV|WhatsApp|Line|Snapchat/i.test(ua);
}

export async function shareOrSaveBlob(
  blob: Blob,
  filename: string,
  archetypeTitle: string
): Promise<ShareResult> {
  const file = new File([blob], filename, { type: 'image/png' });

  // Nivel 1: Compartir archivo nativo (Safari iOS 15+, Chrome Android)
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: 'Mi AWS Cloud Wrapped 2026',
        text: `Soy ${archetypeTitle} en AWS User Group Cochabamba 2026.`,
      });
      return { method: 'native-share' };
    } catch (err) {
      if ((err as DOMException).name === 'AbortError') {
        return { method: 'cancelled' };
      }
    }
  }

  // Nivel 2: Descarga directa (Desktop y navegadores móviles estándar)
  const objectUrl = URL.createObjectURL(blob);
  if (!isRestrictiveInAppWebView()) {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return { method: 'download', previewUrl: objectUrl };
  }

  // Nivel 3: Fallback infalible para WebView de Instagram / WhatsApp / Facebook
  // Abre <ManualSaveModal/> con <img src={objectUrl} /> y el texto:
  // "Mantén presionada la imagen y toca 'Guardar en Fotos' para subirla a tus Stories."
  return { method: 'manual-save-modal', previewUrl: objectUrl };
}
```

### Regla de Montaje Offscreen
`<ShareableStoryCard />` (`1080×1920`) y `<ShareableMemeCard />` (`1080×1350`) se montan **bajo demanda** dentro de un portal invisible (`position: fixed; top: 0; left: -9999px; pointer-events: none; aria-hidden: true;`) para ahorrar memoria RAM en celulares durante los primeros slides.

---

## 7. Checklist Visual Pre-Commit (Validación de QA en Antigravity)

- [ ] **Prueba `360×640` (DevTools):** Los 6 slides y la pantalla 404 caben completos sin scrollbar interno ni botones cortados.
- [ ] **Prueba `1920×1080` y `2560×1440`:** El escenario se mantiene centrado en formato Cinema Stage con controles laterales y navegación por teclado (`←`, `→`, `Espacio`).
- [ ] **Auditoría Anti-Slop:** Cero gradientes neón morados, cero lluvias de emojis, todas las cifras en `JetBrains Mono` con `tabular-nums`, grano SVG activo.
- [ ] **Prueba de exportación en iPhone real (Safari + WebView de WhatsApp):** La imagen `1080×1920` conserva las fuentes (`Space Grotesk` + `JetBrains Mono`), logo y QR nítidos, respeta las Safe Zones y activa el Nivel 3 ("Mantén presionada la imagen") dentro de WebViews restrictivos.
- [ ] **Prueba de pausa táctil:** Mantener presionado un slide pausa la barra de progreso, atenúa el HUD y al soltar no salta al siguiente slide.