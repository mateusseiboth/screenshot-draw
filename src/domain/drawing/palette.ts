export interface Swatch {
  readonly id: string;
  readonly hex: string;
}

export interface Rgb {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
}

export const PALETTE: readonly Swatch[] = [
  { id: "red", hex: "#e01b24" },
  { id: "orange", hex: "#ff7800" },
  { id: "yellow", hex: "#f6d32d" },
  { id: "green", hex: "#33d17a" },
  { id: "blue", hex: "#3584e4" },
  { id: "purple", hex: "#9141ac" },
  { id: "white", hex: "#ffffff" },
  { id: "black", hex: "#000000" },
];

export const DEFAULT_SWATCH: Swatch = PALETTE[0] ?? { id: "red", hex: "#e01b24" };

export const StrokeSize = {
  THIN: 2,
  MEDIUM: 5,
  THICK: 10,
} as const;
export type StrokeSize = (typeof StrokeSize)[keyof typeof StrokeSize];

export interface StrokeSizeOption {
  readonly id: string;
  readonly size: StrokeSize;
}

export const STROKE_SIZES: readonly StrokeSizeOption[] = [
  { id: "thin", size: StrokeSize.THIN },
  { id: "medium", size: StrokeSize.MEDIUM },
  { id: "thick", size: StrokeSize.THICK },
];

const HEX_COLOR = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

const toUnit = (component: string): number => Number.parseInt(component, 16) / 255;

export class InvalidColorError extends Error {
  constructor(hex: string) {
    super(`Cor inválida: ${hex}. Use o formato #rrggbb.`);
    this.name = new.target.name;
  }
}

export const parseHex = (hex: string): Rgb => {
  const match = HEX_COLOR.exec(hex);
  if (!match) throw new InvalidColorError(hex);

  const [, red = "", green = "", blue = ""] = match;
  return { red: toUnit(red), green: toUnit(green), blue: toUnit(blue) };
};
