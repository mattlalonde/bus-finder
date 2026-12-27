import { describe, expect, test } from "vitest";
import { isLineDataItem, isLineStop } from "./LineMap";

describe("line map type guards", () => {
  test("recognises stops and route segments", () => {
    expect(isLineStop({ type: "line-stop", name: "Stop" })).toBe(true);
    expect(isLineDataItem({ type: "line-data-item", lineId: "24" })).toBe(true);
    expect(isLineStop(null)).toBe(false);
    expect(isLineDataItem({ type: "line-stop" })).toBe(false);
  });
});