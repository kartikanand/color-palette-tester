// Pure color helpers (no DOM), tested with `node --test`.

export const MAX_COLORS = 12;

/** "#abc", "abc" or "#AABBCC" to "#aabbcc". Returns null for anything else. */
export function normalizeHex(value) {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  const hex = match[1].toLowerCase();
  return "#" + (hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex);
}

/** Every hex color in a piece of text, in order and without repeats. */
export function parsePalette(text) {
  const colors = text.split(/[^0-9a-z#]+|(?=#)/i).map(normalizeHex).filter(Boolean);
  return [...new Set(colors)].slice(0, MAX_COLORS);
}

/** Relative luminance, as defined by WCAG 2.1. */
export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

export function grade(ratio) {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "Large";
  return "Fail";
}

/** Rounds down, so 4.499 never reads as a passing 4.5. */
export const formatRatio = (ratio) => (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2);
