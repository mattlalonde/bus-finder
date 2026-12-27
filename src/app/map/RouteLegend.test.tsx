import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { LineData } from "@/models/LineMap";
import { RouteLegend } from "./RouteLegend";

const lineData: LineData = [
  {
    type: "line-data-item",
    lineId: "73",
    lineName: "73",
    branchId: 0,
    direction: "outbound",
    colour: { red: 1, green: 2, blue: 3 },
    path: [],
    stops: [],
  },
  {
    type: "line-data-item",
    lineId: "38",
    lineName: "38",
    branchId: 0,
    direction: "inbound",
    colour: { red: 4, green: 5, blue: 6 },
    path: [],
    stops: [],
  },
];

describe("route legend", () => {
  test("hovering a route reports that route until the pointer leaves", async () => {
    const user = userEvent.setup();
    const onHover = vi.fn();

    render(
      <RouteLegend
        lineData={lineData}
        hiddenKeys={[]}
        focusedKey={null}
        fullRoute={false}
        onToggleHidden={vi.fn()}
        onDeselectAll={vi.fn()}
        onSelectAll={vi.fn()}
        onFocus={vi.fn()}
        onHover={onHover}
        onToggleFullRoute={vi.fn()}
      />
    );

    const route = screen.getByRole("button", { name: /73/ });
    await user.hover(route);
    expect(onHover).toHaveBeenLastCalledWith("73:outbound");

    await user.unhover(route);
    expect(onHover).toHaveBeenLastCalledWith(null);
  });
});
