import { describe, expect, test } from "vitest";
import { busRouteApiUrl, clampRadius, readRadiusParam } from "./searchParams";

describe("search params", () => {
  test("encodes postcodes that contain spaces", () => {
    expect(
      busRouteApiUrl({
        searchType: "postcode",
        searchFor: "SW1A 1AA",
        radius: "500",
      })
    ).toBe("/map/api?searchType=postcode&searchFor=SW1A+1AA&radius=500");
  });

  test("prefers radius and falls back to the legacy range param", () => {
    expect(readRadiusParam(new URLSearchParams("range=800"))).toBe("800");
    expect(readRadiusParam(new URLSearchParams("radius=900&range=800"))).toBe(
      "900"
    );
  });

  test("adds extent only for a full-route search", () => {
    expect(
      busRouteApiUrl({
        searchType: "latlng",
        searchFor: "51.5,-0.1",
        radius: "500",
        extent: "full",
      })
    ).toBe("/map/api?searchType=latlng&searchFor=51.5%2C-0.1&radius=500&extent=full");

    expect(
      busRouteApiUrl({
        searchType: "latlng",
        searchFor: "51.5,-0.1",
        radius: "500",
        extent: "radius",
      })
    ).toBe("/map/api?searchType=latlng&searchFor=51.5%2C-0.1&radius=500");
  });

  test("clamps the radius to the supported range", () => {
    expect(clampRadius(50)).toBe(200);
    expect(clampRadius(5000)).toBe(1500);
    expect(clampRadius(Number.NaN)).toBe(500);
  });
});
