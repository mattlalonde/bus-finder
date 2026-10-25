import { RgbColour } from "@/app/map/api/colour";
import { LineData } from "@/models/LineMap";

export type LegendRow = {
  key: string;
  lineId: string;
  lineName: string;
  direction: string;
  stopCount: number;
  colour: RgbColour;
};

export function routeKey(line: { lineId: string; direction: string }) {
  return `${line.lineId}:${line.direction}`;
}

export function visibleLineData(
  lineData: LineData,
  hiddenKeys: readonly string[],
  hoveredKey: string | null
): LineData {
  if (hoveredKey) {
    return lineData.filter((line) => routeKey(line) === hoveredKey);
  }

  return lineData.filter((line) => !hiddenKeys.includes(routeKey(line)));
}

export function legendRows(lineData: LineData): LegendRow[] {
  const rows = new Map<string, LegendRow>();

  for (const line of lineData) {
    const key = routeKey(line);
    const existing = rows.get(key);
    if (existing) {
      existing.stopCount += line.stops.length;
      continue;
    }

    rows.set(key, {
      key,
      lineId: line.lineId,
      lineName: line.lineName,
      direction: line.direction,
      stopCount: line.stops.length,
      colour: line.colour,
    });
  }

  return [...rows.values()];
}
