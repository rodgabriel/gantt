function clamp(value: number, min: number = 0, max: number = 100): number {
  return Math.min(Math.max(value, min), max);
}

function parseColor(color: string): [number, number, number, "hex" | "rgb"] {
  color = color.trim();

  if (color.startsWith("#")) {
    let hex = color.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    const int = parseInt(hex, 16);
    return [(int >> 16) & 255, (int >> 8) & 255, int & 255, "hex"];
  }

  const rgbMatch = color.match(/rgba?\(([^)]+)\)/i);
  if (rgbMatch) {
    const [r, g, b] = rgbMatch[1].split(",").map((n) => parseFloat(n));
    return [r, g, b, "rgb"];
  }

  throw new Error("Unsupported color format");
}

function formatColor(
  r: number,
  g: number,
  b: number,
  format: "hex" | "rgb"
): string {
  const [cr, cg, cb] = [Math.round(r), Math.round(g), Math.round(b)];

  if (format === "hex") {
    return (
      "#" + [cr, cg, cb].map((c) => c.toString(16).padStart(2, "0")).join("")
    );
  } else {
    return `rgb(${cr}, ${cg}, ${cb})`;
  }
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return [h, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360;
  s /= 100;
  l /= 100;

  const hue2rgb = (p: number, q: number, t: number): number => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;

  const r = hue2rgb(p, q, h + 1 / 3);
  const g = hue2rgb(p, q, h);
  const b = hue2rgb(p, q, h - 1 / 3);

  return [r * 255, g * 255, b * 255];
}

export function lighten(color: string, percent: number = 20): string {
  const [r, g, b, format] = parseColor(color);
  const [h, s, l] = rgbToHsl(r, g, b);

  const newL = clamp(l + percent, 0, 100);
  const [newR, newG, newB] = hslToRgb(h, s, newL);

  return formatColor(newR, newG, newB, format);
}

export function darken(color: string, percent: number = 60): string {
  const [r, g, b, format] = parseColor(color);
  const [h, s, l] = rgbToHsl(r, g, b);

  const newL = clamp(l - percent, 0, 100);
  const [newR, newG, newB] = hslToRgb(h, s, newL);

  return formatColor(newR, newG, newB, format);
}
