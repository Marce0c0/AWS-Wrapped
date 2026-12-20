/**
 * Bloques de construcción estilo re:Invent 2026: cuadrado de color plano con una
 * sola forma negra. Se usan como franja de marca (landing, recibo y PNG exportables).
 */
export const BLOCK_COLORS = [
  '#FF9900', // orange
  '#FF6EB4', // pink
  '#4763FF', // blue
  '#C8F031', // lime
  '#9B6BFF', // purple
  '#6CCBFF', // sky
  '#FF5638', // red
  '#EBCDA5', // tan
] as const;

const INK = '#0A0A14';

const SHAPES: JSX.Element[] = [
  <circle key="dot" cx="50" cy="50" r="24" />,
  <g key="dumbbell">
    <circle cx="31" cy="50" r="17" />
    <circle cx="69" cy="50" r="17" />
    <path d="M31 40 Q50 48 69 40 L69 60 Q50 52 31 60 Z" />
  </g>,
  <g key="lobes">
    <circle cx="50" cy="30" r="13" />
    <circle cx="70" cy="50" r="13" />
    <circle cx="50" cy="70" r="13" />
    <circle cx="30" cy="50" r="13" />
    <rect x="34" y="34" width="32" height="32" />
  </g>,
  <g key="trio">
    <circle cx="50" cy="31" r="14" />
    <circle cx="33" cy="63" r="14" />
    <circle cx="67" cy="63" r="14" />
  </g>,
  <path key="arc" d="M22 78 A56 56 0 0 1 78 22 L78 44 A34 34 0 0 0 44 78 Z" />,
  <g key="moons">
    <path d="M46 22 A28 28 0 0 0 46 78 Z" />
    <path d="M54 22 A28 28 0 0 1 54 78 Z" />
  </g>,
];

export function BuildingBlock({ index, size }: { index: number; size: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0, background: BLOCK_COLORS[index % BLOCK_COLORS.length] }}
    >
      <g fill={INK}>{SHAPES[(index * 5) % SHAPES.length]}</g>
    </svg>
  );
}

/** Fila de bloques. `offset` rota colores y formas para que dos franjas no se repitan. */
export function BlockStrip({ count, size, offset = 0, className }: { count: number; size: number; offset?: number; className?: string }) {
  return (
    <div className={className} style={{ display: 'flex' }} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <BuildingBlock key={i} index={i + offset} size={size} />
      ))}
    </div>
  );
}
