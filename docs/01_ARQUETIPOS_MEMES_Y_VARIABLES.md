# 01 — Motor de Arquetipos AWS, Memes, Variables Divertidas e Imágenes de Poder
**Archivo:** `docs/01_ARQUETIPOS_MEMES_Y_VARIABLES.md`  
**Versión:** 2.0 (Definitiva)  
**Proyecto:** AWS Cloud Wrapped 2026 — AWS User Group Cochabamba  
**Región lógica:** `bo-cocha-1`  
**Objetivo del documento:** Definir la lógica determinística, el tono editorial anti-AI-slop, el banco completo de memes, los "Stats de Poder", las 14 variables derivadas y el contrato TypeScript que convierten un CSV simple de Meetup en una experiencia única, graciosa y compartible en Instagram Stories, WhatsApp Status y LinkedIn.

---

## 1. Reglas Editoriales (Manifiesto de Tono Anti-AI-Slop)

El humor y los textos de este proyecto deben sentirse escritos por alguien que realmente estuvo peleando con el proyector antes de un Meetup en Cochabamba, **jamás** por un copywriter genérico de IA.

### Prohibiciones absolutas en el copy
- **NO** usar frases motivacionales huecas: *"¡Gracias por ser parte de este increíble viaje!"*, *"¡Desata tu potencial en la nube!"*, *"¡Juntos construimos el futuro!"*.
- **NO** usar lluvia de emojis (`🚀✨🔥💡🎉`) en títulos ni al final de cada oración. Si un dato necesita un marcador visual, se usa un tag técnico de consola (`[STATUS: LIVE]`, `TIER: LEGENDARY`, `EXIT_CODE: 0`).
- **NO** hablar en segunda persona corporativa ("Estimado miembro"). Se tutea directo, con ironía amistosa y código compartido entre devs, estudiantes y builders.
- **NO** insultar ni avergonzar al que fue a pocos eventos. Si alguien dio RSVP y no fue, el chiste es cómplice ("el tráfico de las 6:30 PM", "tu instancia entró en timeout"), nunca agresivo.

### Fórmula de humor que sí funciona para compartir
> **[Concepto técnico real de AWS]** + **[Situación cotidiana de un Meetup en Cocha]** + **[Dato real del usuario]**

- *Mal (AI-slop):* *"¡Eres una estrella de la nube! Asististe a 6 eventos este año."*
- *Bien:* *"Instancia `EC2 Reserved`. 6 eventos presenciales, $0.00 en la tarjeta y ya sabes exactamente qué enchufe funciona en el auditorio."*

---

## 2. ¿Qué Servicio AWS Eres? (Los 9 Arquetipos + Rareza + Cartas de Poder)

En lugar de una etiqueta plana, cada miembro desbloquea una **"Carta de Poder Cloud"** (estilo carta coleccionable metálica / consola táctica) que incluye:
1. **Servicio AWS asignado** (nombre técnico + apodo comunitario).
2. **Nivel de Rareza** (`COMMON`, `UNCOMMON`, `RARE`, `EPIC`, `LEGENDARY`, `MYTHIC`, `ANOMALY`).
3. **3 Barras de Poder (15–99)** calculadas con sus datos reales (`UPTIME`, `HYPE`, `NETWORKING`).
4. **Firma de Animación propia** al revelarse en el Slide 3.
5. **Copy, predicción y caption del meme armados con sus datos reales** por el motor de historias (`scripts/wrapped_stories.py`, ver más abajo), para que dos amigos del mismo arquetipo no lean el mismo texto y ninguna frase contradiga sus números.

### Reglas de asignación (evaluadas estrictamente de arriba hacia abajo)

| Prioridad | ID Interno | Servicio AWS (Arquetipo) | Rareza | Color Acento | Condición de Disparo | Firma de Animación en el Reveal |
| :---: | :--- | :--- | :---: | :---: | :--- | :--- |
| **1** | `root_account` | **IAM Root Account (Sin MFA)** | `MYTHIC` | `#F59E0B` | `role` en `['lead', 'organizer', 'organizador', 'co-organizer', 'volunteer', 'voluntario', 'speaker']` | Flash rojo `ROOT ACCESS` que se consolida en borde dorado metálico con `SPRING_HEAVY`. |
| **2** | `ec2_reserved` | **EC2 Reserved Instance** | `LEGENDARY` | `#FF9900` | `attended >= max(5, 70% de eventos del año)` | 3 barras de CPU suben en cascada y la carta cae con impacto seco (`scale: 1.12 -> 1`). |
| **3** | `lambda_cold_start` | **AWS Lambda en Cold Start** | `EPIC` | `#FB7185` | `rsvp_yes >= 3` y `(attended <= 1 o cold_start_rate >= 65%)` | Loader congelado en `98%` que hace glitch a `504 TIMEOUT` y rebota revelando la carta. |
| **4** | `s3_glacier` | **S3 Glacier Deep Archive** | `RARE` | `#38BDF8` | `days_in_cloud >= 180` y `attended == 1` | Descongelado (`blur(14px)` escarchado que se limpia de golpe) con `RESTORED`. |
| **5** | `spot_instance` | **EC2 Spot Instance** | `RARE` | `#A3E635` | `attended` entre `2` y `3` (sin evento insignia) o asistencia puntual dispersa | Entrada diagonal relámpago (`x: 60, skewX: -6 -> 0`) con etiqueta `-90% COST`. |
| **6** | `cloudfront_edge` | **CloudFront Edge Cache** | `UNCOMMON` | `#2DD4BF` | Asistió al evento insignia (`Community Day` / mayor convocatoria) y `attended >= 2` | Dos anillos concéntricos SVG se expanden desde el centro (`12ms · BO-COCHA-EDGE`). |
| **7** | `fresh_iam` | **New IAM User (ReadOnly)** | `UNCOMMON` | `#22C55E` | `joined_date` en los últimos 120 días de 2026 y `attended >= 1` | Bloque terminal (`AttachUserPolicy: CochaBuilder2026`) que se pliega al header de la carta. |
| **8** | `auto_scaling` | **EC2 Auto Scaling Group** | `COMMON` | `#F97316` | `attended >= 40%` de los eventos del año | Dos cartas fantasma en abanico (`±8deg`) que se fusionan detrás de la principal. |
| **9** | `cloudwatch_lurker` | **CloudWatch Silent Observer** | `ANOMALY` | `#94A3B8` | Miembro presente en el CSV de Meetup pero `attended == 0` | Línea de barrido horizontal estilo radar que revela la carta con `clip-path`. |

*(Quien no aparece en absoluto en la exportación de Meetup recibe el **Flujo B: `HTTP 404 — Instance Not Launched`**, detallado en la Sección 5).*

---

### Motor de Historias (`scripts/wrapped_stories.py`)

El copy de la Carta de Poder, la predicción del próximo año y el caption del meme ya no salen de 3 variantes fijas. Antes, dos personas del mismo arquetipo recibían con frecuencia el mismo texto palabra por palabra, y algunas frases contradecían los datos (por ejemplo, "Cero caídas" a alguien que faltó a 2 eventos).

Cómo funciona:
- **Piezas con condición.** Cada arquetipo tiene piezas en 3 ranuras (apertura, detalle y cierre), más listas de predicciones y captions. Cada pieza puede llevar una condición sobre los datos: "Cero caídas" solo aparece si no faltó a ningún evento, y "racha de N eventos seguidos" solo si el calendario de la comunidad está completo.
- **Datos reales dentro del texto.** Las piezas usan eventos, fechas y conteos de la persona: primer y último evento, evento más concurrido, veces que dijo "Asistiré", días en el grupo. El plural se resuelve solo ("1 llegada real", "3 llegadas reales").
- **Sin repetir.** La combinación se elige de forma determinística con el hash del correo. Si ya la recibió otra persona del mismo arquetipo, el motor busca la que menos piezas repita.
- **Largo controlado.** La frase de cierre solo se agrega si la apertura y el detalle son cortos. Las combinaciones de más de 170 caracteres solo se usan si no hay otra, para que la carta quepa en 360 px.

Con 40 personas sintéticas por arquetipo, el motor produce entre 36 y 40 copies distintos por arquetipo. Para cambiar el tono, edita solo los diccionarios de piezas en `scripts/wrapped_stories.py`. Las reglas de tono de la Sección 1 siguen vigentes.

### Detalle de Habilidades por Arquetipo (Sincronizado con el Pipeline Python)

#### 1. `root_account` — IAM Root Account (Sin MFA)
- **Subtítulo:** *"Tienes todas las llaves y ningún minuto libre."*
- **Habilidad Especial:** Rescate HDMI: consigue un adaptador que funcione faltando 4 minutos para empezar.
- **Debilidad:** Nunca escuchó una charla completa sin levantarse. Ni una.

#### 2. `ec2_reserved` — EC2 Reserved Instance
- **Subtítulo:** *"Te reservaste el año entero para la comunidad."*
- **Habilidad Especial:** Radar de primera fila: llega antes que el proyector.
- **Debilidad:** No sabe decir que no a un workshop con pizza.

#### 3. `lambda_cold_start` — AWS Lambda en Cold Start
- **Subtítulo:** *"Muchas ganas. Arranque lento."*
- **Habilidad Especial:** 'Asistiré' exprés: confirma en 0.2 segundos con toda la fe del lunes.
- **Debilidad:** El tráfico de las 6:30, la lluvia sorpresa y la cama calientita.

#### 4. `s3_glacier` — S3 Glacier Deep Archive
- **Subtítulo:** *"Apareces poco, pero cuando apareces, se nota."*
- **Habilidad Especial:** Despertar selectivo: ignora 9 avisos y aparece justo en el evento grande.
- **Debilidad:** Tarda meses en descongelarse entre un meetup y otro.

#### 5. `spot_instance` — EC2 Spot Instance
- **Subtítulo:** *"Llegas sin avisar, aprovechas todo y desapareces."*
- **Habilidad Especial:** Entrada ninja: llega a la mejor charla y se va con los stickers.
- **Debilidad:** Cualquier plan de último momento le gana al networking.

#### 6. `cloudfront_edge` — CloudFront Edge Cache
- **Subtítulo:** *"No vas a todos, pero nunca te pierdes el más grande."*
- **Habilidad Especial:** Olfato de evento grande: sabe qué fecha va a reventar de gente.
- **Debilidad:** Los meetups chiquitos del martes no le llegan.

#### 7. `fresh_iam` — New IAM User (ReadOnly)
- **Subtítulo:** *"Recién llegas, y ya con tu primer check-in."*
- **Habilidad Especial:** Pregunta sin miedo: hace la pregunta que todos tenían y nadie hizo.
- **Debilidad:** Todavía confunde dos servicios con nombre parecido (como todos).

#### 8. `auto_scaling` — EC2 Auto Scaling Group
- **Subtítulo:** *"Subes cuando el tema vale la pena, bajas cuando la agenda aprieta."*
- **Habilidad Especial:** Balance perfecto: trabajo o U, y aun así comunidad.
- **Debilidad:** Si hay dos eventos la misma semana, necesita 15 días para recuperarse.

#### 9. `cloudwatch_lurker` — CloudWatch Silent Observer
- **Subtítulo:** *"Lo viste todo desde el grupo de WhatsApp."*
- **Habilidad Especial:** Visto en 4 segundos: lee cada anuncio y reacciona con pulgar arriba.
- **Debilidad:** Pasar del chat a la silla.

---

## 3. Banco de Memes e "Imágenes de Poder"

Todos los assets visuales viven en `/public/assets/memes/` en formato `.webp` (`< 120 KB` cada uno, proporción `4:3` o `1:1` de alta nitidez) para garantizar carga rápida en 4G y exportación sin errores CORS en Safari iOS.

### Separación visual clave (Diseño serio + Humor viral)
- **Slide 3 (Carta de Poder del Arquetipo):** Usa un **Emblema Vectorial / Arte de Poder limpio + Foil Metálico 3D**. Se siente como una credencial coleccionable de alto diseño.
- **Slide 4 (Tu Meme del 2026):** Usa la **imagen meme real** montada dentro del componente **`<PowerMemeFrame />`** (marco estilo expediente técnico `EXHIBIT_ID: MEME-2026`, sello animado con física *Stamp Slam* y caption dinámico generado con los números reales del usuario fuera de la foto).

### Catálogo de Memes (generados con `scripts/build_memes.py`)

Los memes son plantillas clásicas de [imgflip](https://imgflip.com/memetemplates) con textos adaptados a AWS y a la vida de un meetup, más Kiro (el fantasma de [kiro.dev](https://kiro.dev)) de sticker con gorrito navideño. El script descarga las plantillas a `raw_memes/` (ignorado por Git), escribe los textos y exporta `.webp` de lado mayor 900 px y menos de 120 KB. Para cambiar un chiste, edita la lista `MEMES` del script y vuelve a ejecutarlo.

El caption de abajo del meme lo genera el motor de historias con los datos de cada persona (ver Sección 2).

| Archivo (`/public/assets/memes/`) | Destino | Plantilla | Texto del meme | Sello (`memeStamp`) |
| :--- | :--- | :--- | :--- | :---: |
| `root-chaos.webp` | `root_account` | *This Is Fine* | "El organizador a las 18:59" / "Proyector sin HDMI, Wi-Fi caído, 40 sin credencial" / "Todo bajo control." | `ROOT // NO MFA` |
| `ec2-reserved.webp` | `ec2_reserved` | *Drake Hotline Bling* | No: "Ir al meetup cuando me acuerdo" / Sí: "Reservar todo el año en primera fila" | `99.9% UPTIME` |
| `lambda-timeout.webp` | `lambda_cold_start` | *Anakin y Padmé, 4 paneles* | "Le di 'Asistiré' en Meetup" / "¿Y vas a ir, verdad?" / ... / "¿Vas a ir... verdad?" | `504 TIMEOUT` |
| `s3-glacier.webp` | `s3_glacier` | *Sleeping Shaq* | "Los 9 meetups normales del año" (Zzz...) / "El Community Day con pizza y stickers gratis" (¿¡Pizza gratis!?) | `RESTORED` |
| `spot-instance.webp` | `spot_instance` | *Bob Esponja: "Bueno, yo me voy"* | "Yo cuando termina la última charla y anuncian: ¡ahora viene el networking!" / "Bueno, yo me voy" | `-90% COST` |
| `cloudfront-edge.webp` | `cloudfront_edge` | *Novio distraído* | "Yo" mirando a "El evento más grande del año", ignorando a "Los meetups chiquitos del martes" | `LOW LATENCY` |
| `fresh-iam.webp` | `fresh_iam` | *Is This a Pigeon?* | "Yo, nuevo en el grupo" / "Dos desconocidos hablando de la nube" / "¿Esto es networking?" | `NEW POLICY` |
| `auto-scaling.webp` | `auto_scaling` | *Buff Doge vs. Cheems* | "Yo cuando la charla es de IA" / "Yo cuando la charla es de facturación" | `SCALED OUT` |
| `cloudwatch-lurker.webp` | `cloudwatch_lurker` | *Homero en el arbusto* | En el grupo: "¿Quién viene al meetup?" / Yo: (desaparece en el arbusto) | `OBSERVING` |
| `404-not-found.webp` | **Flujo B (404)** | *Surprised Pikachu* | "Yo: nunca me uní al Meetup / Yo: abro el Wrapped / La app: HTTP 404 / Yo:" | `HTTP 404` |

`billing-zero.webp` (Slide 1, opcional) no se genera: el Slide 1 funciona sin imagen.

---

## 4. Motor de 14 Variables Divertidas (Desde un CSV Simple de Meetup)

A partir de columnas básicas (`Name`, `Email`, `Joined Group on`, `RSVPs Yes`, `Attended`, `Events`, `Role`), el script de ingesta genera **14 variables personalizadas** por persona:

| # | Variable | Fórmula / Fuente | Ejemplo de Salida en UI |
| :-: | :--- | :--- | :--- |
| 1 | `userArn` | `arn:aws:ug-cocha:2026:member/<slug>-<hmac4>` | `arn:aws:ug-cocha:2026:member/camila-8f2a` |
| 2 | `slaUptime` | `round((attended / totalEvents2026) * 100, 1)` | `80.0%` — *"Mejor disponibilidad que `us-east-1` un martes."* |
| 3 | `coldStartRate` | `round(((rsvpYes - attended) / max(1, rsvpYes)) * 100, 1)` | `80.0%` — *"Dijiste 'voy' 5 veces; la instancia arrancó 1."* |
| 4 | `communityPercentile` | Percentil real entre todos los miembros con `attended >= 1` | `Top 5%` de los builders más constantes de Cochabamba. |
| 5 | `daysInCloud` | `(2026-12-31 - joined_date).days` | `492 días` en el grupo sin pagar factura. |
| 6 | `freeTierSavedBs` | `attended * 45` (valor simbólico en Bolivianos) | `$0.00 USD` pagados · ~`Bs. 360` ahorrados en Free Tier. |
| 7 | `estimatedHoursLearned` | `attended * 2.5` (horas promedio por evento/workshop) | `20.0 horas` de arquitectura, demos y charlas en vivo. |
| 8 | `peakMonth` | Mes con más asistencias. Si empatan y fue en 6 meses o más: `Todo el año`; si empatan en menos meses: el mes de su evento más concurrido. Sin asistencias: `Standby` | `Octubre` *(Pico de tráfico: Community Day)* |
| 9 | `firstDeployEvent` | Primer evento al que asistió en 2026 | `Intro a Serverless en Cocha` |
| 10 | `signatureEvent` | Evento con mayor convocatoria al que asistió el usuario (vacío si no fue a ninguno) | `AWS Student Community Day Cochabamba` |
| 11 | `rsvpTiming` *(opcional)* | Solo con 2+ RSVP fechados en los CSV de eventos (`RSVPed on`): `early` si >=60% se reservó con 7+ días de anticipación, `last_minute` si >=50% fue el mismo día o la víspera. Meetup no exporta hora de llegada, así que no se mide "llegó tarde". | `{ "kind": "early", "pct": 100 }` |
| 12 | `powerStats` | `{ uptime, hype, networking }` normalizados de `15` a `99` | Barras animadas RPG en su Carta de Poder. |
| 13 | `accentHex` | Color semántico del arquetipo (sin neones chillones) | `#FF9900`, `#38BDF8`, `#22C55E`, `#F59E0B`, etc. |
| 14 | `flavorSeed` | `int(email_hmac[:8], 16) % 3` | Se conserva por compatibilidad. El texto ya lo elige el motor de historias. |
| 15 | `forecast2027` | Elegida por el motor de historias entre las predicciones que aplican a sus datos, sin repetir dentro del arquetipo | `> 2027_FORECAST: Pasas de asistente VIP a dar tu primera lightning talk.` |

---

## 5. Flujo B: Experiencia "404 con FOMO"

Cuando un usuario verifica su correo por OTP pero **no aparece en el CSV de Meetup 2026**, el backend devuelve `{ "found": false }` y la app abre una mini-experiencia diseñada para sacar una sonrisa y convertirlo en miembro activo para 2027:

### Bloque B1 — `HTTP 404 // INSTANCE_NOT_LAUNCHED`
- **Badge superior pulsante:** `HTTP 404 · NO ESTÁS EN LA LISTA`
- **Titular:** *"Uff… este año no sales en el Wrapped."*
- **Visual:** `<PowerMemeFrame />` con `404-not-found.webp` (Pikachu sorprendido) + sello animado `NO CHECK-IN`. Caption: *"Buscamos tu correo en todos los buckets de Cochabamba. Ni en Glacier apareciste."*
- **Copy:** *"Tal vez te registraste con otro correo, o 2026 se te pasó volando. Tranqui: en 2027 te guardamos silla, pizza y tu propio Wrapped."*
- **CTA Primario (Naranja AWS):** `Quiero mi Wrapped 2027` -> enlace directo al Meetup oficial.
- **Secundario:** `← Probar con otro correo`.

---

## 6. Mecánica de Viralidad (2 Formatos Compartibles con 1 Toque)

1. **Tarjeta Principal `9:16` (`1080 × 1920 px`) — Slide 6:** Pensada para **Instagram Stories, WhatsApp Status y LinkedIn** (bloque central seguro de `1080 × 1440 px` respetando safe zones). Reúne Arquetipo + Emblema de Poder + Recibo monoespaciado (`EVENTOS`, `UPTIME`, `TOP %`, `$0.00`) + `forecast2027` + QR compacto hacia la app.
2. **Meme Independiente `4:5` (`1080 × 1350 px`) — Slide 4:** Botón `Guardar este meme` debajo de `<PowerMemeFrame />`. Permite reenviar solo su meme enmarcado con su caption personalizado en grupos de WhatsApp o LinkedIn.

---

## 7. Contrato TypeScript Definitivo (`src/types/wrapped.ts`)

```ts
export type ArchetypeId =
  | 'root_account'
  | 'ec2_reserved'
  | 'lambda_cold_start'
  | 's3_glacier'
  | 'spot_instance'
  | 'cloudfront_edge'
  | 'fresh_iam'
  | 'auto_scaling'
  | 'cloudwatch_lurker';

export type RarityTier =
  | 'COMMON'
  | 'UNCOMMON'
  | 'RARE'
  | 'EPIC'
  | 'LEGENDARY'
  | 'MYTHIC'
  | 'ANOMALY';

export interface PowerStats {
  uptime: number;      // 15 - 99
  hype: number;        // 15 - 99
  networking: number;  // 15 - 99
}

export interface MemberWrappedPayload {
  year: number;
  firstName: string;
  userArn: string;
  flavorSeed: 0 | 1 | 2;
  stats: {
    attendedCount: number;
    rsvpYesCount: number;
    totalCommunityEvents: number;
    slaUptime: number;
    coldStartRate: number;
    daysInCloud: number;
    communityPercentile: number;
    freeTierSavedBs: number;
    estimatedHoursLearned: number;
    peakMonth: string;
    firstDeployEvent: string;
    signatureEvent: string;
  };
  archetype: {
    id: ArchetypeId;
    title: string;
    subtitle: string;
    rarity: RarityTier;
    accentHex: string;
    specialAbility: string;
    weakness: string;
    copy: string;
    powerStats: PowerStats;
    memeAsset: string;
    memeStamp: string;
    memeCaption: string;
  };
  forecast2027: string;
}

export type GetMyWrappedResponse =
  | { found: true; data: MemberWrappedPayload }
  | { found: false };
```