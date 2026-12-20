import communityConfig from '../../config/community.config.json';
import type { ArchetypeId, MemberWrappedPayload, RarityTier } from '../types/wrapped';

// Modo demo: todo es inventado en el navegador. No hay datos reales ni se guarda nada.

type Range = [number, number];

interface ArchetypeSeed {
  id: ArchetypeId;
  title: string;
  accentHex: string;
  rarity: RarityTier;
  memeAsset: string;
  attend: Range; // meetups a los que "fue", para que las stats cuadren con el arquetipo
  extraRsvp: Range; // confirmaciones de más sobre las asistencias
  days?: Range; // días en el grupo
  timing?: 'early' | 'last_minute';
  stamps: string[];
  subtitles: string[];
  copy: string[];
  abilities: string[];
  weaknesses: string[];
  captions: string[];
}

// Variables de plantilla: {name} {n} {rsvp} {total} {first} {sig} {days} {sla} {cold} {apar}
const SEEDS: ArchetypeSeed[] = [
  {
    id: 'ec2_reserved', title: 'EC2 Reserved Instance', accentHex: '#FF9900', rarity: 'LEGENDARY',
    memeAsset: '/assets/memes/ec2-reserved.webp', attend: [7, 10], extraRsvp: [0, 1], timing: 'early',
    stamps: ['99.9% UPTIME', 'RESERVADO 1 AÑO', 'SLA CUMPLIDO'],
    subtitles: ['Te reservaste el año entero para la comunidad.', 'Contrato de 12 meses con el auditorio.'],
    copy: [
      '{name}, llegaste a {n} de {total} meetups. El proyector ya te reconoce y la silla de la primera fila lleva tu nombre.',
      'Abriste el año en {first} y lo cerraste en {sig}. Si fuera un contrato, ya tendrías descuento por volumen.',
      '{n} meetups y cero excusas. Tu calendario tiene más eventos de AWS que reuniones de trabajo.',
      '{name}, el grupo te quiere tanto que ya tememos que te mudes al auditorio. {n} meetups este año.',
    ],
    abilities: [
      'Radar de primera fila: llega antes que el proyector.',
      'Sabe cuántas salteñas quedan sin mirar la mesa.',
      'Detecta un meetup nuevo a tres kilómetros.',
      'Se sienta, abre la laptop y ya está en la nube.',
    ],
    weaknesses: [
      'No sabe decir que no a un workshop con pizza.',
      'Se pone nervioso cuando una semana no hay meetup.',
      'Confunde su casa con el auditorio.',
      'Si falta un día, el grupo pregunta si está bien.',
    ],
    captions: [
      '{n} de {total} meetups. Ya mereces llave propia del auditorio.',
      'Uptime {sla}%. Hasta AWS te pide el secreto.',
      'Reserved Instance: pagó todo el año por adelantado en puntualidad.',
    ],
  },
  {
    id: 'lambda_cold_start', title: 'AWS Lambda en Cold Start', accentHex: '#FB7185', rarity: 'EPIC',
    memeAsset: '/assets/memes/lambda-timeout.webp', attend: [1, 4], extraRsvp: [3, 6], timing: 'last_minute',
    stamps: ['504 TIMEOUT', 'COLD START', 'TASK TIMED OUT'],
    subtitles: ['Muchas ganas. Arranque lento.', 'Confirmó rápido. Llegó después.'],
    copy: [
      '"Ya voy saliendo", dijiste desde la cama. Confirmaste {rsvp} veces y llegaste {n}. El cold start es real, {name}.',
      '{rsvp} "asistiré" y {n} llegadas. Tu RSVP es instantáneo, tu cuerpo todavía está inicializando.',
      'Tu timeout favorito es "5 minutitos". {name}, el evento arrancó y tú seguías cargando dependencias.',
      'Prometiste {rsvp} meetups y llegaste a {n}. Tu tasa de cold start es de {cold}%.',
    ],
    abilities: [
      '"Asistiré" exprés: confirma en 0.2 segundos con toda la fe del lunes.',
      'Inventa un tráfico distinto cada vez que llega tarde.',
      'Dice "ya estoy cerca" desde el baño de su casa.',
      'Escala de cero a evento en solo 40 minutos.',
    ],
    weaknesses: [
      'El tráfico de las 6:30, la lluvia sorpresa y la cama calientita.',
      'Cualquier cosa que suene a "hoy a las 7".',
      'El botón de posponer la alarma.',
      'El micro que nunca pasa cuando lo necesita.',
    ],
    captions: [
      '{rsvp} veces "Asistiré". {n} llegadas reales. Leyenda del arranque en frío.',
      'Cold start rate: {cold}%. Clásico.',
      'Confirmó en 0.2 s. Llegó en 48 minutos.',
    ],
  },
  {
    id: 's3_glacier', title: 'S3 Glacier Deep Archive', accentHex: '#38BDF8', rarity: 'RARE',
    memeAsset: '/assets/memes/s3-glacier.webp', attend: [1, 2], extraRsvp: [0, 2], days: [400, 720],
    stamps: ['RESTORED', 'DEEP ARCHIVE', 'RETRIEVAL: 12 H'],
    subtitles: ['Apareces poco, pero cuando apareces, se nota.', 'Almacenado en frío. Recuperación: 12 horas.'],
    copy: [
      '{days} días en el grupo y {n} {apar}. {name}, eres el cometa Halley de la comunidad.',
      'Apareces una vez al año, como los cometas o el tío que vive afuera. Esta vez fue en {sig}.',
      'Tardamos en descongelarte, pero llegaste a {sig}. {name}, el auditorio sintió el cambio de temperatura.',
      'Se activó el protocolo de recuperación y apareciste en {sig}. Todos aplaudieron, {name}.',
    ],
    abilities: [
      'Despertar selectivo: ignora 9 avisos y aparece justo en el evento grande.',
      'Resiste meses sin abrir el grupo de WhatsApp.',
      'Aparece con cara de "¿qué me perdí?" y se lo pierde igual.',
      'Durabilidad de once nueves: nunca se va, pero tampoco responde.',
    ],
    weaknesses: [
      'Tarda meses en descongelarse entre un meetup y otro.',
      'El costo de recuperación: hay que pedirle tres veces que venga.',
      'El silencio en el chat del grupo.',
      'No sabe qué pasó en los últimos 11 meses.',
    ],
    captions: [
      'Rescate del congelador: {n} {apar} en {days} días.',
      'Restauración completada. Costo: 3 recordatorios y una salteña.',
      'Deep Archive: {days} días sin señales de vida.',
    ],
  },
  {
    id: 'fresh_iam', title: 'New IAM User (ReadOnly)', accentHex: '#22C55E', rarity: 'UNCOMMON',
    memeAsset: '/assets/memes/fresh-iam.webp', attend: [1, 2], extraRsvp: [0, 1], days: [5, 90],
    stamps: ['NEW POLICY', 'READONLY', 'PRIMER LOGIN'],
    subtitles: ['Recién llegas, y ya con tu primer check-in.', 'Permisos mínimos, ganas máximas.'],
    copy: [
      '{name}, llevas {days} días en el grupo y ya sabes dónde queda el baño del auditorio. Eso es avance.',
      'Tu primer meetup fue {first}. Gran elección, {name}: empezaste con el pie derecho.',
      '{days} días en la comunidad y ya preguntaste lo que nadie se atrevía. Bienvenido, {name}.',
      'Tu cuenta es tan nueva que todavía huele a Free Tier. Cuídala, {name}.',
    ],
    abilities: [
      'Pregunta sin miedo: hace la pregunta que todos tenían y nadie hizo.',
      'Todo le parece increíble porque es la primera vez.',
      'Toma notas de todo, hasta del nombre del wifi.',
      'Hace amigos con solo preguntar "¿y tú qué haces en AWS?".',
    ],
    weaknesses: [
      'Todavía confunde dos servicios con nombre parecido (como todos).',
      'Cree que "Región" y "Zona de disponibilidad" son lo mismo.',
      'Le da miedo tocar el botón de eliminar.',
      'Se pierde entre los 200 servicios de la consola.',
    ],
    captions: [
      'Recién llegas: {days} días en el grupo y el primer logro desbloqueado.',
      'Permisos: ReadOnly. Entusiasmo: AdministratorAccess.',
      'Usuario nuevo detectado. Políticas todavía en revisión.',
    ],
  },
  {
    id: 'root_account', title: 'IAM Root Account (Sin MFA)', accentHex: '#F59E0B', rarity: 'MYTHIC',
    memeAsset: '/assets/memes/root-chaos.webp', attend: [9, 10], extraRsvp: [0, 0], timing: 'early',
    stamps: ['ROOT // NO MFA', 'ADMIN ACCESS', 'SUEÑO: DENEGADO'],
    subtitles: ['Tienes todas las llaves y ningún minuto libre.', 'Acceso total. Descanso: denegado.'],
    copy: [
      'Llegaste primero, te fuiste último y te tocó la última porción de pizza, ya fría. {n} meetups, {name}.',
      '{name}, estuviste en {n} de {total} eventos y siempre tenías el cable que faltaba.',
      'Tienes permisos de administrador sobre el auditorio, el proyector y la pizza. {n} meetups lo demuestran.',
      '{n} meetups y cero charlas escuchadas completas. {name}, siempre había algo que arreglar.',
    ],
    abilities: [
      'Rescate HDMI: consigue un adaptador que funcione faltando 4 minutos para empezar.',
      'Sabe dónde está cada enchufe, cable y alargue del auditorio.',
      'Arregla el wifi con solo mirar el router.',
      'Tiene el número de cada persona que importa en la comunidad.',
    ],
    weaknesses: [
      'Nunca escuchó una charla completa sin levantarse. Ni una.',
      'Dejó el MFA para después, igual que sus vacaciones.',
      'Su WhatsApp tiene más grupos de organización que amigos.',
      'No sabe delegar. Nada. Jamás.',
    ],
    captions: [
      '{n} de {total} eventos con credencial de staff y cero charlas completas.',
      'Root sin MFA: pura energía caótica.',
      'Acceso total. Sueño: denegado.',
    ],
  },
  {
    id: 'spot_instance', title: 'Spot Instance Intermitente', accentHex: '#A78BFA', rarity: 'EPIC',
    memeAsset: '/assets/memes/spot-instance.webp', attend: [2, 5], extraRsvp: [1, 3],
    stamps: ['INTERRUPTED', 'AVISO: 2 MIN', 'TERMINATED'],
    subtitles: ['Apareces, desapareces, y siempre vuelves.', 'Precio bajo, disponibilidad incierta.'],
    copy: [
      '{name}, apareces cuando menos lo esperamos. {n} meetups este año, todos con salida de emergencia anticipada.',
      'Te interrumpieron {rsvp} veces y volviste {n}. Tu tolerancia a fallos es admirable.',
      '"Solo me quedo un ratito", dijiste. {n} meetups después, seguimos esperando que termines de irte.',
      'Capacidad sobrante, compromiso variable. {name}, el grupo te quiere igual, con aviso de 2 minutos.',
    ],
    abilities: [
      'Aparece, aporta lo mejor del evento y desaparece sin despedirse.',
      'Sabe irse justo antes de que pidan voluntarios.',
      'Tolera cualquier interrupción menos la de la pizza.',
      'Reaparece cuando ya nadie lo esperaba.',
    ],
    weaknesses: [
      'Cualquier plan que dure más de una hora y media.',
      'El aviso de interrupción justo en la mejor parte.',
      'Se va antes del sorteo. Siempre ganaba.',
      'Su disponibilidad se negocia en tiempo real.',
    ],
    captions: [
      '{n} apariciones intermitentes. Cierre abrupto incluido.',
      'Interrupción en 2 minutos. Aviso: tarde.',
      'Precio spot: barato. Disponibilidad: ya veremos.',
    ],
  },
  {
    id: 'cloudfront_edge', title: 'CloudFront Edge Location', accentHex: '#6366F1', rarity: 'LEGENDARY',
    memeAsset: '/assets/memes/cloudfront-edge.webp', attend: [5, 8], extraRsvp: [0, 2],
    stamps: ['LOW LATENCY', 'EDGE HIT', 'CACHE HIT 99%'],
    subtitles: ['Cerca de todos, lejos de nadie.', 'Latencia mínima, contactos máximos.'],
    copy: [
      '{name}, conoces a medio auditorio y al otro medio lo saludas de lejos. {n} meetups, cero latencia social.',
      'Sales en todas las fotos grupales, hasta en las que nadie sabe quién tomó. {n} meetups, {name}.',
      'En {sig} saludaste a 40 personas y te fuiste con 3 contactos nuevos. Distribución global confirmada.',
      'Tu red de contactos tiene más puntos de presencia que un CDN. {n} meetups, {name}.',
    ],
    abilities: [
      'Presenta a dos desconocidos y a los 10 minutos ya son socios.',
      'Sabe quién resuelve qué problema en la comunidad.',
      'Cachea todos los chismes del grupo para servirlos al instante.',
      'Sale en la foto grupal siempre, hasta cuando llega tarde.',
    ],
    weaknesses: [
      'Tanto saludo que a veces no llega a ver la charla.',
      'Su caché de nombres se vacía cada tres días.',
      'Se queda platicando en la puerta y bloquea el paso.',
      'Demasiados contactos y muy poco tiempo para responderles.',
    ],
    captions: [
      '{n} meetups. Latencia social: 0 ms.',
      'Edge location detectada en el pasillo, saludando a todos.',
      'Caché de contactos: lleno. Charla escuchada: pendiente.',
    ],
  },
  {
    id: 'auto_scaling', title: 'Auto Scaling Group', accentHex: '#14B8A6', rarity: 'RARE',
    memeAsset: '/assets/memes/auto-scaling.webp', attend: [4, 8], extraRsvp: [0, 2],
    stamps: ['SCALING OUT', 'CAPACIDAD DESEADA', 'COOLDOWN: 1 FIN DE SEMANA'],
    subtitles: ['Te adaptas a cualquier carga sin quejarte.', 'Si hay más gente, tú también escalas.'],
    copy: [
      '{name}, si el evento se llena tú escalas, y si queda vacío también. {n} meetups sin perder la calma.',
      'Llegaste a {n} meetups de todo tamaño. Cuando se juntaron 80 personas pediste más sillas, no más tiempo.',
      'Tu energía sube con el público. En {sig} no cabía un alfiler y tú estabas feliz.',
      '{n} meetups, cero estrés. Tu política de escalado es "lo que haga falta".',
    ],
    abilities: [
      'Se adapta a cualquier formato: charla, taller o hackathon.',
      'Trae más sillas justo cuando se necesitan.',
      'Crece con el evento y baja cuando termina, sin dejar basura.',
      'Si falta un ponente, cubre su charla en 5 minutos.',
    ],
    weaknesses: [
      'A veces escala tanto que se olvida de descansar.',
      'Su alarma de cansancio salta tarde.',
      'Dice que sí a todo y después sufre en silencio.',
      'Su período de enfriamiento dura exactamente un fin de semana.',
    ],
    captions: [
      '{n} meetups. Capacidad deseada: alcanzada.',
      'Scale out completado. Scale in: pendiente.',
      'Política de escalado: pizza + gente.',
    ],
  },
  {
    id: 'cloudwatch_lurker', title: 'CloudWatch Silent Lurker', accentHex: '#8B5CF6', rarity: 'UNCOMMON',
    memeAsset: '/assets/memes/cloudwatch-lurker.webp', attend: [1, 4], extraRsvp: [0, 2],
    stamps: ['METRICS ONLY', 'VISTO', 'INSUFFICIENT DATA'],
    subtitles: ['Observas todo, comentas poco, juzgas en silencio.', 'Lee cada log. Nunca escribe uno.'],
    copy: [
      '{name}, lees cada mensaje del grupo y respondes con un emoji tres días después. {n} meetups en modo observador.',
      'Estuviste en {n} meetups y nadie te escuchó decir una palabra. Eso sí, tomaste mejores notas que los ponentes.',
      '{days} días leyendo el grupo en silencio. {name}, tu métrica favorita es "visto".',
      'Tu alarma de participación nunca se disparó, pero apareciste en {sig} y todo el mundo lo notó.',
    ],
    abilities: [
      'Lee el chat entero y solo reacciona con un pulgar arriba.',
      'Sabe todo lo que pasó, aunque no haya dicho nada.',
      'Detecta un error de sintaxis en la diapositiva desde el fondo.',
      'Registra cada detalle sin dejar rastro.',
    ],
    weaknesses: [
      'Responder un mensaje antes de las 48 horas.',
      'Si le piden opinar en voz alta, lanza una excepción.',
      'Prefiere la métrica al micrófono.',
      'Sus mejores ideas quedaron en la carpeta de borradores.',
    ],
    captions: [
      '{days} días en el grupo. Mensajes enviados: bueno, unos pocos.',
      'Estado: visto. Respuesta: pendiente.',
      'Alarma de participación en OK. Siempre.',
    ],
  },
];

const MEETUP_PRICE_BS: Range = [180, 650];
const RARITIES: RarityTier[] = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'ANOMALY'];
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const NAMES = ['Chuy', 'Maru', 'Lucho', 'Nayra', 'Toto', 'Pepe', 'Vale', 'Dani', 'Rafa', 'Lupe'];

const EVENTS = [
  'Kickoff Cloud Cocha',
  'Taller de IAM y el borrado misterioso',
  'Lambda y Salteñas Night',
  'Hackathon de las 3 de la mañana',
  'S3 y el misterio del bucket público',
  'VPC Lab perdidos en la subred',
  'Docker sin miedo (casi)',
  'Bedrock Night de IA sin alucinar',
  'Kiro Beginners Workshop',
  'AWS Student Community Day Cochabamba',
  'Meetup de la Factura Sorpresa',
  'DynamoDB y la tabla que nunca escala',
  'Study Jam de certificaciones',
  'CloudWatch y las alarmas que nadie escucha',
];
// Los nombres de evento van dentro de frases: sin signos propios al final para no duplicar el punto.

const FORECASTS = [
  'Pasas de la primera fila al escenario: tu primera charla relámpago de 10 minutos.',
  'Pones alarma, sales a tiempo y llegas ANTES de que empiece la primera charla.',
  'Llevas a un amigo y le dices que "es solo un ratito". Se queda hasta el cierre.',
  'Consigues tu primera certificación AWS y celebramos con pizza (tú invitas).',
  'Por fin entiendes la diferencia entre Región y Zona de disponibilidad. Probablemente.',
  'Te animas a preguntar en voz alta. El auditorio te aplaude, nadie sabía la respuesta.',
  'Alguien te confunde con staff y terminas armando el proyector.',
  'Prometes no desplegar los viernes. Lo cumples hasta el segundo viernes.',
  'Alguien te pide consejo de arquitectura. Respondes "depende" y quedas como experto.',
  'Ganas el sorteo de stickers y los pegas en una laptop que no es tuya.',
  'Tu primera caída en producción será memorable. Nosotros ya tenemos las salteñas.',
  '{name}, por fin le ganas al "ya voy saliendo": llegas con 10 minutos de sobra.',
];

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];
const int = ([min, max]: Range): number => min + Math.floor(Math.random() * (max - min + 1));
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
// Una sola pasada: lo que escriba la persona en su nombre no se vuelve a interpretar como plantilla.
const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));

export function generateDemoWrapped(firstName?: string): MemberWrappedPayload {
  const name = firstName?.trim() || pick(NAMES);
  const seed = pick(SEEDS);
  const total = communityConfig.totalCommunityEvents;

  const attended = clamp(int(seed.attend), 1, total);
  const rsvp = clamp(attended + int(seed.extraRsvp), attended, total);
  const days = int(seed.days ?? [30, 700]);
  const sla = Math.round((attended / total) * 1000) / 10;
  const cold = Math.round(((rsvp - attended) / rsvp) * 1000) / 10;
  // Más asistencias, mejor puesto (número más bajo), con un poco de ruido.
  const percentile = clamp(Math.round(((total - attended) / total) * 85) + int([1, 8]), 1, 99);

  const first = pick(EVENTS);
  // Con un solo meetup, el primero y el estrella son el mismo; con más, distintos.
  const sig = attended === 1 ? first : pick(EVENTS.filter((e) => e !== first));
  const vars = {
    name, n: attended, rsvp, total, first, sig, days, sla, cold,
    apar: attended === 1 ? 'aparición' : 'apariciones',
  };

  return {
    year: communityConfig.year,
    firstName: name,
    userArn: `arn:aws:${communityConfig.arnNamespace}:demo:${crypto.randomUUID().slice(0, 8)}`,
    flavorSeed: pick([0, 1, 2] as const),
    stats: {
      attendedCount: attended,
      rsvpYesCount: rsvp,
      totalCommunityEvents: total,
      slaUptime: sla,
      coldStartRate: cold,
      daysInCloud: days,
      communityPercentile: percentile,
      // "Factura" inventada: cada meetup cuesta distinto (entrada, pizza, proyector). Tope 6.500, cabe en el contador.
      freeTierSavedBs: Array.from({ length: attended }, () => int(MEETUP_PRICE_BS)).reduce((a, b) => a + b, 0),
      estimatedHoursLearned: attended * communityConfig.hoursPerEvent,
      peakMonth: attended >= 9 ? 'Todo el año' : pick(MONTHS),
      firstDeployEvent: first,
      signatureEvent: sig,
      yearActivityCoverage: attended * 10,
      rsvpTiming: Math.random() < 0.7
        ? { kind: seed.timing ?? pick(['early', 'last_minute'] as const), pct: int([40, 98]) }
        : undefined,
    },
    archetype: {
      id: seed.id,
      title: seed.title,
      subtitle: pick(seed.subtitles),
      // 60% la rareza propia del arquetipo, 40% cualquiera: así hasta el más común puede salir MYTHIC.
      rarity: Math.random() < 0.6 ? seed.rarity : pick(RARITIES),
      accentHex: seed.accentHex,
      specialAbility: pick(seed.abilities),
      weakness: pick(seed.weaknesses),
      copy: fill(pick(seed.copy), vars),
      powerStats: {
        uptime: clamp(15 + attended * 8 + int([-5, 5]), 15, 99),
        hype: int([15, 99]),
        networking: int([15, 99]),
      },
      memeAsset: seed.memeAsset,
      memeStamp: pick(seed.stamps),
      memeCaption: fill(pick(seed.captions), vars),
    },
    forecast2027: fill(pick(FORECASTS), vars),
  };
}
