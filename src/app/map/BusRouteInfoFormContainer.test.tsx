import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { BusRouteInfoFormContainer } from "./BusRouteInfoFormContainer";

vi.mock("next/navigation", () => ({
  useSearchParams: () =>
    new URLSearchParams("searchType=postcode&searchFor=SW1A+1AA&radius=800"),
}));

describe("bus route search form", () => {
  test("hides the form and shows the current search", async () => {
    const user = userEvent.setup();
    render(<BusRouteInfoFormContainer />);

    expect(screen.getByLabelText("Search For")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "Hide search" }));

    expect(screen.queryByLabelText("Search For")).toBeNull();
    expect(screen.getByText("SW1A 1AA · Postcode · 800m")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "Show search" }));

    expect(screen.getByLabelText("Search For")).toBeDefined();
  });
});
