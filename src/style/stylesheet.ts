import { PALETTE, STROKE_SIZES, type StrokeSizeOption, type Swatch } from "@domain/drawing/palette";

const DOT_BASE_PX = 4;

export const swatchClassOf = (swatch: Swatch): string => `ssd-swatch-${swatch.id}`;

export const sizeClassOf = (option: StrokeSizeOption): string => `ssd-size-${option.id}`;

const TEMPLATE = `
.ssd-toolbar {
  padding: 6px;
  spacing: 6px;
  border-radius: 18px;
  margin-top: 16px;
  background-color: #222226;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
  color: #ffffff;
}

.ssd-group {
  spacing: 2px;
}

.ssd-separator {
  width: 1px;
  margin: 6px 2px;
  background-color: rgba(255, 255, 255, 0.15);
}

.ssd-button {
  padding: 8px;
  border-radius: 12px;
  color: #ffffff;
}

.ssd-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.ssd-button:active {
  background-color: rgba(255, 255, 255, 0.16);
}

.ssd-button:checked {
  background-color: rgba(255, 255, 255, 0.22);
}

.ssd-button:insensitive {
  color: rgba(255, 255, 255, 0.35);
}

.ssd-button:focus {
  box-shadow: inset 0 0 0 2px -st-accent-color;
}

.ssd-grip {
  padding: 8px 2px;
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.ssd-grip:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.1);
}

.ssd-icon {
  icon-size: 16px;
}

.ssd-swatch-button {
  padding: 5px;
  border-radius: 999px;
}

.ssd-swatch-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.ssd-swatch-button:checked {
  background-color: rgba(255, 255, 255, 0.3);
}

.ssd-swatch {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
}

.ssd-size-dot {
  border-radius: 999px;
  background-color: #ffffff;
}
{{swatches}}
{{sizes}}
`;

const swatchRules = (): string =>
  PALETTE.map(
    (swatch) => `.${swatchClassOf(swatch)} {\n  background-color: ${swatch.hex};\n}`,
  ).join("\n\n");

const sizeRules = (): string =>
  STROKE_SIZES.map((option, index) => {
    const dot = DOT_BASE_PX + index * DOT_BASE_PX;
    return `.${sizeClassOf(option)} {\n  width: ${dot}px;\n  height: ${dot}px;\n}`;
  }).join("\n\n");

export const buildStylesheet = (): string =>
  TEMPLATE.replace("{{swatches}}", `\n${swatchRules()}\n`)
    .replace("{{sizes}}", sizeRules())
    .trimStart();
