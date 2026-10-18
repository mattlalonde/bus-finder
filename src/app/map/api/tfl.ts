import { LineResponse, LineStopPoint } from "@/models/Line";
import { LineData, LineDataItem } from "@/models/LineMap";
import { PlaceResponse } from "@/models/Place";
import { colourForLine } from "./colour";
import { contiguousStopsWithinRadius } from "./clipStops";
import { GetBusRouteDataResponse } from "./types";

export type RouteExtent = "radius" | "full";

const TFL_CACHE = { next: { revalidate: 3600 } } as const;

function withAppKey(url: string) {
  const appKey = process.env.TFL_APP_KEY;
  if (!appKey) return url;

  const parsed = new URL(url);
  parsed.searchParams.set("app_key", appKey);
  return parsed.toString();
}

export async function getBusRouteData(
  lat: number,
  lng: number,
  distance: number = 500,
  extent: RouteExtent = "radius"
): Promise<GetBusRouteDataResponse> {
  const placeData = await getPlaceData(lat, lng, distance);
  const lineIds = Array.from(
    new Set(placeData.places.flatMap((p) => p.lines.map((l) => l.id)))
  );

  const lineResults = await Promise.allSettled(
    lineIds.map((id) => getLineData(id))
  );
  const lineResponses = lineResults.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : []
  );

  const lineData: LineData = lineResponses.flatMap((lr) => {
    return lr.stopPointSequences.flatMap((sps) => {
      const stopGroups =
        extent === "full"
          ? [sps.stopPoint]
          : contiguousStopsWithinRadius(
              sps.stopPoint,
              { lat, lng },
              distance
            );

      return stopGroups.map((stops) => toLineDataItem(sps, stops));
    });
  });

  return { lineData, lat, lng };
}

function toLineDataItem(
  sequence: LineResponse["stopPointSequences"][number],
  stops: LineStopPoint[]
): LineDataItem {
  return {
    type: "line-data-item",
    lineId: sequence.lineId,
    lineName: sequence.lineName,
    branchId: sequence.branchId,
    direction: sequence.direction,
    colour: colourForLine(sequence.lineId, sequence.direction),
    path: stops.map((stop) => [stop.lon, stop.lat]),
    stops: stops.map((stop) => ({
      type: "line-stop",
      name: stop.name,
      latitude: stop.lat,
      longitude: stop.lon,
    })),
  };
}

async function getPlaceData(lat: number, lng: number, distance: number = 500) {
  const requestUrl = `https://api.tfl.gov.uk/Place?radius=${distance}&type=NaptanPublicBusCoachTram&activeOnly=true&lat=${lat}&lon=${lng}`;

  const res = await fetch(withAppKey(requestUrl), TFL_CACHE);
  if (!res.ok) {
    throw new Error("Failed to fetch place data");
  }

  return res.json() as Promise<PlaceResponse>;
}

async function getLineData(id: string, direction: string = "all") {
  const requestUrl = `https://api.tfl.gov.uk/Line/${id}/Route/Sequence/${direction}`;

  const res = await fetch(withAppKey(requestUrl), TFL_CACHE);
  if (!res.ok) {
    throw new Error("Failed to fetch line data");
  }

  return res.json() as Promise<LineResponse>;
}
