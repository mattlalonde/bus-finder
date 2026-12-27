import { afterEach, describe, expect, test, vi } from "vitest";
import { fetchBusRouteData } from "./fetchBusRouteData";

describe("fetchBusRouteData", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("throws the API error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: "Could not find that postcode" }), {
            status: 400,
          })
      )
    );

    await expect(fetchBusRouteData("/map/api")).rejects.toThrow(
      "Could not find that postcode"
    );
  });
});
