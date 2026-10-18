export const LONDON_BOUNDS = {
  minLat: 51.2,
  maxLat: 51.8,
  minLng: -0.6,
  maxLng: 0.4,
};

export function isInsideLondon(latitude: number, longitude: number) {
  return (
    latitude >= LONDON_BOUNDS.minLat &&
    latitude <= LONDON_BOUNDS.maxLat &&
    longitude >= LONDON_BOUNDS.minLng &&
    longitude <= LONDON_BOUNDS.maxLng
  );
}

export function parseLatLng(value: string) {
  const parts = value.split(",");
  if (parts.length !== 2) {
    return { ok: false as const, reason: "invalid" as const };
  }

  const latitude = Number(parts[0]);
  const longitude = Number(parts[1]);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return { ok: false as const, reason: "invalid" as const };
  }

  if (!isInsideLondon(latitude, longitude)) {
    return { ok: false as const, reason: "outside" as const };
  }

  return { ok: true as const, latitude, longitude };
}
