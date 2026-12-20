/**
 * Logo oficial de AWS User Group Cochabamba (PNG con fondo transparente en public/brand/).
 * Con texto usa el logo completo; sin texto, solo el hexágono (tamaños chicos y sellos,
 * donde el texto no se leería).
 */
interface UGBadgeProps {
  size?: number;
  withText?: boolean;
  className?: string;
}

// Proporción alto/ancho de cada PNG: evita que el layout salte mientras carga la imagen.
const LOGO = { src: '/brand/ug-logo.png', ratio: 982 / 640 };
const HEX = { src: '/brand/ug-hex.png', ratio: 590 / 512 };

export function UGBadge({ size = 96, withText = true, className }: UGBadgeProps) {
  const { src, ratio } = withText ? LOGO : HEX;
  return (
    <img
      src={src}
      width={size}
      height={Math.round(size * ratio)}
      alt="AWS User Group Cochabamba"
      className={className}
      draggable={false}
    />
  );
}
