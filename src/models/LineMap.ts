import { RgbColor } from "polished/lib/types/color";

export type LineStop = {
  type: "line-stop";
  name: string;
  latitude: number;
  longitude: number;
};

export function isLineStop(value: unknown): value is LineStop {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === "line-stop"
  );
}

export type LineDataItem = {
  type: "line-data-item";
  lineId: string;
  lineName: string;
  branchId: number;
  direction: string;
  colour: RgbColor;
  path: [longitude: number, latitude: number][];
  stops: LineStop[];
};

export function isLineDataItem(value: unknown): value is LineDataItem {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === "line-data-item"
  );
}

export type LineData = LineDataItem[];
