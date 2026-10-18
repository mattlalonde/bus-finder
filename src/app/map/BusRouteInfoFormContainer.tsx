"use client";

import { useSearchParams } from "next/navigation";
import { BusRouteInfoForm, BusRouteInfoFormValues } from "./BusRouteInfoForm";
import { readRadiusParam } from "./searchParams";

export function BusRouteInfoFormContainer() {
  const searchParams = useSearchParams();
  const searchTypeParam = searchParams.get("searchType");
  const searchType =
    searchTypeParam === "postcode" || searchTypeParam === "latlng"
      ? searchTypeParam
      : undefined;
  const searchFor = searchParams.get("searchFor") ?? undefined;
  const radiusParam = readRadiusParam(searchParams);
  const parsedRadius = radiusParam ? Number.parseInt(radiusParam, 10) : undefined;
  const radius =
    parsedRadius !== undefined && Number.isFinite(parsedRadius)
      ? parsedRadius
      : undefined;

  const onSubmit = (values: BusRouteInfoFormValues) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("searchType", values.searchType);
    params.set("searchFor", values.searchFor);
    params.set("radius", values.radius.toString());
    params.delete("range");

    window.history.pushState(null, "", `?${params.toString()}`);
  };

  return (
    <BusRouteInfoForm
      onSubmit={onSubmit}
      searchType={searchType}
      searchFor={searchFor}
      radius={radius}
    />
  );
}
