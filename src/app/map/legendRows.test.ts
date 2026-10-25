import { describe, expect, test } from "vitest";
import { LineDataItem } from "@/models/LineMap";
import { legendRows, visibleLineData } from "./legendRows";

function line(overrides: Partial<LineDataItem> = {}): LineDataItem {
  return {
    type: "line-data-item",
    lineId: "73",
    lineName: "73",
    branchId: 0,
    direction: "outbound",
    colour: { red: 1, green: 2, blue: 3 },
    path: [],
    stops: [
      {
        type: "line-stop",
        name: "A",
        latitude: 51.5,
        longitude: -0.1,
      },
    ],
    ...overrides,
  };
}

describe("legend rows", () => {
  test("groups clipped segments of the same line and direction", () => {
    const rows = legendRows([
      line(),
      line({
        branchId: 1,
        stops: [
          {
            type: "line-stop",
            name: "B",
            latitude: 51.51,
            longitude: -0.11,
          },
          {
            type: "line-stop",
            name: "C",
            latitude: 51.52,
            longitude: -0.12,
          },
        ],
      }),
      line({ direction: "inbound", stops: [] }),
    ]);

    expect(rows).toEqual([
      expect.objectContaining({
        key: "73:outbound",
        stopCount: 3,
        direction: "outbound",
      }),
      expect.objectContaining({
        key: "73:inbound",
        stopCount: 0,
        direction: "inbound",
      }),
    ]);
  });
});

describe("visible line data", () => {
  const outbound = line();
  const inbound = line({ direction: "inbound" });

  test("hides routes that are unchecked", () => {
    expect(visibleLineData([outbound, inbound], ["73:inbound"], null)).toEqual([
      outbound,
    ]);
  });

  test("shows only the hovered route", () => {
    expect(
      visibleLineData([outbound, inbound], ["73:outbound"], "73:outbound")
    ).toEqual([outbound]);
  });
});
