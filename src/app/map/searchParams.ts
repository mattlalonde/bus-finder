export const MIN_RADIUS = 200;
export const MAX_RADIUS = 1500;
export const DEFAULT_RADIUS = 500;

export function clampRadius(value: number) {
  if (!Number.isFinite(value)) return DEFAULT_RADIUS;
  return Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, Math.round(value)));
}

export function readRadiusParam(params: { get(name: string): string | null }) {
  return params.get("radius") ?? params.get("range");
}

export function busRouteApiUrl(input: {
  searchType: string;
  searchFor: string;
  radius: string;
  extent?: string | null;
}) {
  const params = new URLSearchParams({
    searchType: input.searchType,
    searchFor: input.searchFor,
    radius: input.radius,
  });
  if (input.extent === "full") {
    params.set("extent", "full");
  }
  return `/map/api?${params.toString()}`;
}
