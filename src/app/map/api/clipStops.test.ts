import { describe, expect, test } from "vitest";
import { contiguousStopsWithinRadius } from "./clipStops";

const origin = { lat: 51.5, lng: -0.1 };

describe("contiguousStopsWithinRadius", () => {
  test("splits a route that leaves and re-enters the radius", () => {
    const stops = [
      { name: "inside-a", lat: 51.5, lon: -0.1 },
      { name: "inside-b", lat: 51.501, lon: -0.1 },
      { name: "outside", lat: 51.53, lon: -0.1 },
      { name: "inside-c", lat: 51.502, lon: -0.101 },
    ];

    const segments = contiguousStopsWithinRadius(stops, origin, 500);

    expect(segments.map((segment) => segment.map((stop) => stop.name))).toEqual([
      ["inside-a", "inside-b"],
      ["inside-c"],
    ]);
  });

  test("returns no segments when every stop is outside the radius", () => {
    const stops = [{ name: "far", lat: 51.7, lon: 0.2 }];

    expect(contiguousStopsWithinRadius(stops, origin, 500)).toEqual([]);
  });
});