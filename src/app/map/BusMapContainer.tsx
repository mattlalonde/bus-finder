"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { GetBusRouteDataResponse } from "./api/types";
import { BusMap } from "./BusMap";
import { LatLngPair } from "@/models/LatLngPair";
import { fetchBusRouteData } from "./fetchBusRouteData";
import { RouteLegend } from "./RouteLegend";
import { busRouteApiUrl, clampRadius, readRadiusParam } from "./searchParams";

const unknowResponse: GetBusRouteDataResponse = {
  lineData: [],
  lat: 51.517867, // default to center of London
  lng: -0.086384,
};

const queryFn = async (
  searchType?: string | null,
  searchFor?: string | null,
  radius?: string | null,
  extent?: string | null
) => {
  if (!searchType || !searchFor) {
    return unknowResponse;
  }

  return fetchBusRouteData(
    busRouteApiUrl({
      searchType,
      searchFor,
      radius: radius ?? "500",
      extent,
    })
  );
};

export function BusMapContainer() {
  const searchParams = useSearchParams();
  const searchType = searchParams.get("searchType");
  const searchFor = searchParams.get("searchFor");
  const radius = readRadiusParam(searchParams);
  const extent = searchParams.get("extent") === "full" ? "full" : null;
  const searchKey = `${searchType ?? ""}|${searchFor ?? ""}|${radius ?? ""}|${extent ?? ""}`;
  const [trackedSearch, setTrackedSearch] = useState(searchKey);
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  if (searchKey !== trackedSearch) {
    setTrackedSearch(searchKey);
    setHiddenKeys([]);
    setFocusedKey(null);
    setHoveredKey(null);
  }

  const { data, error, fetchStatus, isError } = useQuery<GetBusRouteDataResponse>({
    queryKey: ["bus-route-data", { searchType, searchFor, radius, extent }],
    queryFn: () => queryFn(searchType, searchFor, radius, extent),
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

  const onToggleFullRoute = (full: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (full) {
      params.set("extent", "full");
    } else {
      params.delete("extent");
    }
    window.history.pushState(null, "", `?${params.toString()}`);
  };

  const lineData = data?.lineData ?? unknowResponse.lineData;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="h-2 w-full">
        {fetchStatus === "fetching" && (
          <progress
            className="progress progress-primary w-full"
            aria-label="Loading bus routes"
          ></progress>
        )}
      </div>
      {isError && (
        <p className="text-error" role="alert">
          {error instanceof Error ? error.message : "Could not load bus routes"}
        </p>
      )}
      <div className="flex min-h-0 flex-1 gap-4">
        <RouteLegend
          lineData={lineData}
          hiddenKeys={hiddenKeys}
          focusedKey={focusedKey}
          fullRoute={extent === "full"}
          onToggleHidden={(key) =>
            setHiddenKeys((current) =>
              current.includes(key)
                ? current.filter((item) => item !== key)
                : [...current, key]
            )
          }
          onDeselectAll={setHiddenKeys}
          onSelectAll={() => setHiddenKeys([])}
          onFocus={(key) =>
            setFocusedKey((current) => (current === key ? null : key))
          }
          onHover={setHoveredKey}
          onToggleFullRoute={onToggleFullRoute}
        />
        <div className="flex min-h-96 min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">
            <BusMap
              lineData={lineData}
              lat={data?.lat ?? unknowResponse.lat}
              lng={data?.lng ?? unknowResponse.lng}
              radius={clampRadius(Number.parseInt(radius ?? "500", 10))}
              hiddenKeys={hiddenKeys}
              focusedKey={focusedKey}
              hoveredKey={hoveredKey}
              onSelectLocation={onSelectLocation}
            />
          </div>
          <p className="pt-2 text-sm">
            <a
              href="https://tfl.gov.uk/info-for/open-data-users/"
              className="link"
            >
              Powered by TfL Open Data
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
