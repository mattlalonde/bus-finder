import { afterEach, describe, expect, test, vi } from "vitest";
import { getLatLngFromPostcode } from "./postcodes";

describe("getLatLngFromPostcode", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("encodes the postcode in the request path", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({ result: { latitude: 51.5, longitude: -0.14 } }),
          { status: 200 }
        )
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(getLatLngFromPostcode("SW1A 1AA")).resolves.toEqual({
      latitude: 51.5,
      longitude: -0.14,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.postcodes.io/postcodes/SW1A%201AA"
    );
  });
});
