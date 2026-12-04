// Colours of the diagram scene. On the page the scene uses the site's CSS variables; the still pictures
// bake the same tokens as hex values, read from `app/assets/css/tailwind.css` (research R5).

/** The colours the scene is drawn with, as CSS values: variables on the page, hex in the pictures. */
export type Colors = {
  primary: string;
  card: string;
  border: string;
  mutedForeground: string;
  foreground: string;
  background: string;
  destructive: string;
};

export type ColorName = keyof Colors;

/** The CSS variable behind each colour. */
export const tokenNames: Record<ColorName, string> = {
  primary: "--primary",
  card: "--card",
  border: "--border",
  mutedForeground: "--muted-foreground",
  foreground: "--foreground",
  background: "--background",
  destructive: "--destructive",
};

/** The colours as the page uses them: the variables follow the site's theme with no script. */
export const cssColors: Colors = Object.fromEntries(
  Object.entries(tokenNames).map(([name, token]) => [name, `var(${token})`])
) as Colors;

type Rgb = [number, number, number];
type Rgba = [number, number, number, number];

const toLinear = (value: number): number =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

const fromLinear = (value: number): number =>
  value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/** Parses `oklch(L C H)` and `oklch(L C H / A)` (A as a number or a percentage) into sRGB 0..1 and alpha. */
export function parseOklch(value: string): Rgba {
  const match = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?)\s*)?\)$/.exec(
    value.trim()
  );
  if (match === null) throw new Error(`not an oklch colour: ${value}`);
  const [, lightnessText = "", lightnessUnit, chromaText = "", hueText = "", alphaText, alphaUnit] = match;
  const lightness = Number(lightnessText) / (lightnessUnit === "%" ? 100 : 1);
  const chroma = Number(chromaText);
  const hue = (Number(hueText) * Math.PI) / 180;
  const alpha = alphaText === undefined ? 1 : Number(alphaText) / (alphaUnit === "%" ? 100 : 1);

  // OKLab to linear sRGB (Björn Ottosson's reference matrices)
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear: Rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const [red, green, blue] = linear.map((channel) => clamp01(fromLinear(clamp01(channel)))) as Rgb;
  return [red, green, blue, alpha];
}

const toHex = ([red, green, blue]: Rgb): string =>
  "#" +
  [red, green, blue]
    .map((channel) => Math.round(clamp01(channel) * 255).toString(16).padStart(2, "0"))
    .join("");

const fromHex = (hex: string): Rgb => {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (match === null) throw new Error(`not a hex colour: ${hex}`);
  return [match[1], match[2], match[3]].map((part) => parseInt(part ?? "0", 16) / 255) as Rgb;
};

/** An opaque oklch colour as hex; a colour with alpha needs `composite` first. */
export function oklchToHex(value: string): string {
  const [red, green, blue, alpha] = parseOklch(value);
  if (alpha !== 1) throw new Error(`colour has alpha, composite it over its background: ${value}`);
  return toHex([red, green, blue]);
}

/** A colour with alpha laid over an opaque hex background, as hex (the dark `--border` has alpha). */
export function composite(value: string, over: string): string {
  const [red, green, blue, alpha] = parseOklch(value);
  const [baseRed, baseGreen, baseBlue] = fromHex(over);
  const mix = (channel: number, base: number): number => channel * alpha + base * (1 - alpha);
  return toHex([mix(red, baseRed), mix(green, baseGreen), mix(blue, baseBlue)]);
}

/** WCAG 2.1 contrast ratio of two hex colours, 1 to 21. */
export function contrastRatio(first: string, second: string): number {
  const luminance = (hex: string): number => {
    const [red, green, blue] = fromHex(hex).map(toLinear) as Rgb;
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [one, other] = [luminance(first), luminance(second)];
  return (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
}

const declarations = (block: string): Map<string, string> =>
  new Map(
    [...block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((match): [string, string] => [
      match[1] ?? "",
      (match[2] ?? "").trim(),
    ])
  );

/**
 * Reads the `:root` and `.dark` blocks of the site's stylesheet text and returns the scene colours of each
 * theme as hex. A missing token is an error that names it and the block.
 */
export function readTokens(css: string): { light: Colors; dark: Colors } {
  const rootBlock = /(?:^|\n)\s*:root\s*\{([^}]*)\}/.exec(css);
  const darkBlock = /(?:^|\n)\s*\.dark\s*\{([^}]*)\}/.exec(css);
  if (rootBlock === null) throw new Error("the stylesheet has no :root block");
  if (darkBlock === null) throw new Error("the stylesheet has no .dark block");

  const read = (block: string, blockName: string): Colors => {
    const tokens = declarations(block);
    const value = (name: ColorName): string => {
      const found = tokens.get(tokenNames[name]);
      if (found === undefined) throw new Error(`token ${tokenNames[name]} missing in ${blockName}`);
      return found;
    };
    const hex = (name: ColorName, over?: string): string => {
      const raw = value(name);
      return /^oklch\([^)]*\/[^)]*\)$/.test(raw) && over !== undefined ? composite(raw, over) : oklchToHex(raw);
    };
    const background = hex("background");
    return {
      primary: hex("primary"),
      card: hex("card"),
      border: hex("border", background),
      mutedForeground: hex("mutedForeground"),
      foreground: hex("foreground"),
      background,
      destructive: hex("destructive"),
    };
  };

  return { light: read(rootBlock[1] ?? "", ":root"), dark: read(darkBlock[1] ?? "", ".dark") };
}
