export type RgbColour = {
  red: number;
  green: number;
  blue: number;
};

export function colourForLine(lineId: string, direction: string): RgbColour {
  const hue = hashHue(lineId);
  const lightness = direction === "inbound" ? 40 : 70;
  return hslToRgb(hue, 80, lightness);
}

function hashHue(lineId: string) {
  let hash = 0;
  for (const char of lineId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash % 360;
}

function hslToRgb(hue: number, saturation: number, lightness: number): RgbColour {
  const sat = saturation / 100;
  const light = lightness / 100;
  const chroma = (1 - Math.abs(2 * light - 1)) * sat;
  const hueSection = hue / 60;
  const x = chroma * (1 - Math.abs((hueSection % 2) - 1));
  const channel = (() => {
    if (hueSection < 1) return [chroma, x, 0];
    if (hueSection < 2) return [x, chroma, 0];
    if (hueSection < 3) return [0, chroma, x];
    if (hueSection < 4) return [0, x, chroma];
    if (hueSection < 5) return [x, 0, chroma];
    return [chroma, 0, x];
  })();
  const match = light - chroma / 2;

  return {
    red: Math.round((channel[0] + match) * 255),
    green: Math.round((channel[1] + match) * 255),
    blue: Math.round((channel[2] + match) * 255),
  };
}
