"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { GetBusRouteDataResponse } from "./api/types";
import { BusMap } from "./BusMap";
import { LatLngPair } from "@/models/LatLngPair";
import { fetchBusRouteData } from "./fetchBusRouteData";
import { busRouteApiUrl, clampRadius, readRadiusParam } from "./searchParams";

const unknowResponse: GetBusRouteDataResponse = {
  lineData: [],
  lat: 51.517867, // default to center of London
  lng: -0.086384,
};

const queryFn = async (
  searchType?: string | null,
  searchFor?: string | null,
  radius?: string | null
) => {
  if (!searchType || !searchFor) {
    return unknowResponse;
  }

  return fetchBusRouteData(
    busRouteApiUrl({
      searchType,
      searchFor,
      radius: radius ?? "500",
    })
  );
};

export function BusMapContainer() {
  const searchParams = useSearchParams();
  const searchType = searchParams.get("searchType");
  const searchFor = searchParams.get("searchFor");
  const radius = readRadiusParam(searchParams);

  const { data, error, fetchStatus, isError } = useQuery<GetBusRouteDataResponse>({
    queryKey: ["bus-route-data", { searchType, searchFor, radius }],
    queryFn: () => queryFn(searchType, searchFor, radius),
    staleTime: Infinity, // cache results for this session
    placeholderData: (previousData) => previousData,
  });

  const onSelectLocation = ({ lat, lng }: LatLngPair) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("searchType", "latlng");
    params.set("searchFor", `${lat},${lng}`);
    params.set("radius", radius ?? "500");
    params.delete("range");

    window.history.pushState(null, "", `?${params.toString()}`);
  };

  return (
    <>
      <div className="w-full h-2">
        {fetchStatus === "fetching" && (
          <progress className="progress progress-primary w-full"></progress>
        )}
      </div>
      {isError && (
        <p className="text-error" role="alert">
          {error instanceof Error ? error.message : "Could not load bus routes"}
        </p>
      )}
      <BusMap
        lineData={data?.lineData ?? unknowResponse.lineData}
        lat={data?.lat ?? unknowResponse.lat}
        lng={data?.lng ?? unknowResponse.lng}
        radius={clampRadius(Number.parseInt(radius ?? "500", 10))}
        onSelectLocation={onSelectLocation}
      />
    </>
  );
}
