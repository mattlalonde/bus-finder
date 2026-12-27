import { clampRadius, DEFAULT_RADIUS } from "../searchParams";
import { isInsideLondon, parseLatLng } from "./location";
import { getLatLngFromPostcode } from "./postcodes";
import { getBusRouteData, RouteExtent } from "./tfl";

function errorResponse(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchType = searchParams.get("searchType");
  const searchFor = searchParams.get("searchFor");
  const extent: RouteExtent =
    searchParams.get("extent") === "full" ? "full" : "radius";
  const radius = clampRadius(
    Number.parseInt(searchParams.get("radius") ?? `${DEFAULT_RADIUS}`, 10)
  );

  if (searchType !== "postcode" && searchType !== "latlng") {
    return errorResponse("Search type must be postcode or latlng");
  }

  if (!searchFor) {
    return errorResponse("Search value is required");
  }

  let latitude: number;
  let longitude: number;

  if (searchType === "postcode") {
    try {
      const postcodeData = await getLatLngFromPostcode(searchFor);
      latitude = postcodeData.latitude;
      longitude = postcodeData.longitude;
    } catch (error) {
      return errorResponse(`Could not find that postcode - ${error}`);
    }

    if (!isInsideLondon(latitude, longitude)) {
      return errorResponse("Coordinates are outside the London search area");
    }
  } else {
    const parsed = parseLatLng(searchFor);
    if (!parsed.ok) {
      return errorResponse(
        parsed.reason === "outside"
          ? "Coordinates are outside the London search area"
          : "Coordinates must be numbers separated by a comma"
      );
    }
    latitude = parsed.latitude;
    longitude = parsed.longitude;
  }

  try {
    const data = await getBusRouteData(latitude, longitude, radius, extent);
    return Response.json({ data });
  } catch (error) {
    return errorResponse(`Could not load bus routes - ${error}`);
  }
}
