import { clampRadius, DEFAULT_RADIUS } from "../searchParams";
import { isInsideLondon, parseLatLng } from "./location";
import { getLatLngFromPostcode } from "./postcodes";
import { getBusRouteData } from "./tfl";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchType = searchParams.get("searchType");
  const searchFor = searchParams.get("searchFor");
  const radius = clampRadius(
    Number.parseInt(searchParams.get("radius") ?? `${DEFAULT_RADIUS}`, 10)
  );

  if (searchType !== "postcode" && searchType !== "latlng") {
    return new Response(
      "Search type must be postcode or latlng",
      { status: 400 }
    );
  }

  if (!searchFor) {
    return new Response("Search value is required", { status: 400 });
  }

  let latitude: number;
  let longitude: number;

  if (searchType === "postcode") {
    try {
      const postcodeData = await getLatLngFromPostcode(searchFor);
      latitude = postcodeData.latitude;
      longitude = postcodeData.longitude;
    } catch (error) {
      return new Response(`Could not find that postcode - ${error}`, {
        status: 400,
      });
    }

    if (!isInsideLondon(latitude, longitude)) {
      return new Response("Coordinates are outside the London search area", {
        status: 400,
      });
    }
  } else {
    const parsed = parseLatLng(searchFor);
    if (!parsed.ok) {
      const message =
        parsed.reason === "outside"
          ? "Coordinates are outside the London search area"
          : "Coordinates must be numbers separated by a comma";
      return new Response(message, { status: 400 });
    }
    latitude = parsed.latitude;
    longitude = parsed.longitude;
  }

  try {
    const data = await getBusRouteData(latitude, longitude, radius);
    return Response.json({ data });
  } catch (error) {
    return new Response(`Could not load bus routes - ${error}`, {
      status: 400,
    });
  }
}
