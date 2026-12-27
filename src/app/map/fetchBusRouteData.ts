import { GetBusRouteDataResponse } from "./api/types";

export async function fetchBusRouteData(url: string) {
  const response = await fetch(url);
  const json = (await response.json()) as {
    data?: GetBusRouteDataResponse;
    error?: string;
  };

  if (!response.ok) {
    throw new Error(json.error ?? "Could not load bus routes");
  }

  if (!json.data) {
    throw new Error("Could not load bus routes");
  }

  return json.data;
}
