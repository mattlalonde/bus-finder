import { beforeEach, describe, expect, test, vi } from "vitest";
import { GET } from "./route";
import { getBusRouteData } from "./tfl";
import { getLatLngFromPostcode } from "./postcodes";

vi.mock("./tfl", () => ({
  getBusRouteData: vi.fn(),
}));

vi.mock("./postcodes", () => ({
  getLatLngFromPostcode: vi.fn(),
}));

const busRouteData = vi.mocked(getBusRouteData);
const postcodeLookup = vi.mocked(getLatLngFromPostcode);

function request(query: string) {
  return GET(new Request(`http://localhost/map/api?${query}`));
}

describe("bus route API", () => {
  beforeEach(() => {
    busRouteData.mockReset();
    postcodeLookup.mockReset();
    busRouteData.mockResolvedValue({
      lineData: [],
      lat: 51.5,
      lng: -0.1,
    });
  });

  test("rejects coordinates that are not numbers", async () => {
    const response = await request("searchType=latlng&searchFor=foo,bar");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Coordinates must be numbers separated by a comma",
    });
    expect(busRouteData).not.toHaveBeenCalled();
  });

  test("rejects coordinates outside London", async () => {
    const response = await request("searchType=latlng&searchFor=0,0&radius=500");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Coordinates are outside the London search area",
    });
    expect(busRouteData).not.toHaveBeenCalled();
  });

  test("clamps the radius before loading routes", async () => {
    const response = await request(
      "searchType=latlng&searchFor=51.5,-0.1&radius=50"
    );

    expect(response.status).toBe(200);
    expect(busRouteData).toHaveBeenCalledWith(51.5, -0.1, 200, "radius");
  });

  test("rejects a postcode that geocodes outside London", async () => {
    postcodeLookup.mockResolvedValue({ latitude: 53.48, longitude: -2.24 });

    const response = await request(
      "searchType=postcode&searchFor=M1%201AE&radius=500"
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Coordinates are outside the London search area",
    });
    expect(busRouteData).not.toHaveBeenCalled();
  });

  test("returns a JSON error when the postcode cannot be found", async () => {
    postcodeLookup.mockRejectedValue(new Error("request not ok"));

    const response = await request(
      "searchType=postcode&searchFor=ZZ99%209ZZ&radius=500"
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: expect.stringContaining("Could not find that postcode"),
    });
  });

  test("returns a JSON error when bus routes cannot be loaded", async () => {
    busRouteData.mockRejectedValue(new Error("tfl unavailable"));

    const response = await request(
      "searchType=latlng&searchFor=51.5,-0.1&radius=500"
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: expect.stringContaining("Could not load bus routes"),
    });
  });
});
