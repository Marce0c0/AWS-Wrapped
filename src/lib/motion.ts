export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
export const EASE_SNAP = [0.16, 1, 0.3, 1] as const;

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
