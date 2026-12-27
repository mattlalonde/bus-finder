import { afterEach, describe, expect, test, vi } from "vitest";
import { getBusRouteData } from "./tfl";

const placeResponse = {
  places: [
    {
      id: "stop-1",
      lines: [{ id: "24" }, { id: "38" }],
    },
  ],
};

function lineResponse(id: string) {
  return {
    stopPointSequences: [
      {
        lineId: id,
        lineName: id,
        direction: "outbound",
        branchId: 0,
        stopPoint: [
          { id: `${id}-a`, name: "A", lat: 51.5, lon: -0.1 },
          { id: `${id}-b`, name: "B", lat: 51.51, lon: -0.11 },
        ],
      },
    ],
  };
}

function jsonResponse(body: unknown, ok = true) {
  return new Response(JSON.stringify(body), {
    status: ok ? 200 : 500,
    headers: { "Content-Type": "application/json" },
  });
}

describe("getBusRouteData", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.TFL_APP_KEY;
  });

  test("keeps the lines that loaded when another line fails", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      const requestUrl = String(url);
      if (requestUrl.includes("/Place")) return jsonResponse(placeResponse);
      if (requestUrl.includes("/Line/24/")) return jsonResponse(lineResponse("24"));
      return jsonResponse({ message: "nope" }, false);
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await getBusRouteData(51.5, -0.1, 500);

    expect(result.lineData.map((line) => line.lineId)).toEqual(["24"]);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/Line/24/"),
      { next: { revalidate: 3600 } }
    );
  });

  test("clips stops to the radius and keeps a stable colour for the full route", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).includes("/Place")) {
        return jsonResponse({
          places: [{ id: "stop-1", lines: [{ id: "24" }] }],
        });
      }
      return jsonResponse(lineResponse("24"));
    });
    vi.stubGlobal("fetch", fetchMock);

    const clipped = await getBusRouteData(51.5, -0.1, 500);
    const full = await getBusRouteData(51.5, -0.1, 500, "full");

    expect(clipped.lineData[0].stops).toHaveLength(1);
    expect(full.lineData[0].stops).toHaveLength(2);
    expect(clipped.lineData[0].colour).toEqual(full.lineData[0].colour);
  });

  test("sends the TfL app key when it is configured", async () => {
    process.env.TFL_APP_KEY = "secret";
    const fetchMock = vi.fn(async (url: string) => {
      const requestUrl = String(url);
      if (requestUrl.includes("/Place")) return jsonResponse(placeResponse);
      if (requestUrl.includes("/Line/24/")) return jsonResponse(lineResponse("24"));
      return jsonResponse(lineResponse("38"));
    });
    vi.stubGlobal("fetch", fetchMock);

    await getBusRouteData(51.5, -0.1, 500);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("app_key=secret"),
      { next: { revalidate: 3600 } }
    );
  });
});
