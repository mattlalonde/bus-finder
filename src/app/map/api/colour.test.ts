import { describe, expect, test } from "vitest";
import { colourForLine } from "./colour";

describe("colourForLine", () => {
  test("keeps the same colour for a line regardless of search order", () => {
    expect(colourForLine("24", "outbound")).toEqual(
      colourForLine("24", "outbound")
    );
    expect(colourForLine("24", "outbound")).not.toEqual(
      colourForLine("38", "outbound")
    );
  });

  test("uses a different lightness for inbound and outbound", () => {
    const inbound = colourForLine("24", "inbound");
    const outbound = colourForLine("24", "outbound");

    expect(inbound).not.toEqual(outbound);
  });
});
