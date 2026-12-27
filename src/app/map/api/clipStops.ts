export function contiguousStopsWithinRadius<T extends { lat: number; lon: number }>(
  stops: T[],
  origin: { lat: number; lng: number },
  radius: number
) {
  const segments: T[][] = [];
  let current: T[] = [];

  for (const stop of stops) {
    const inside =
      distanceMetres(origin.lat, origin.lng, stop.lat, stop.lon) <= radius;
    if (inside) {
      current.push(stop);
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  }

  if (current.length > 0) segments.push(current);
  return segments;
}

function distanceMetres(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
) {
  const earthRadius = 6_371_000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latDelta = toRadians(lat2 - lat1);
  const lngDelta = toRadians(lng2 - lng1);
  const a =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(lngDelta / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.sqrt(a));
}
