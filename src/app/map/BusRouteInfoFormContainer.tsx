"use client";

import { useState } from "react";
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

  const [collapsed, setCollapsed] = useState(false);
  const summary = searchFor
    ? `${searchFor} · ${searchType === "latlng" ? "Lat/Lng" : "Postcode"} · ${radius ?? 500}m`
    : "Search for routes";

  return (
    <section className="rounded-box border border-base-300">
      <div className="flex items-center justify-between gap-3 px-3 py-2">
        <p className="min-w-0 truncate text-sm font-medium">
          {collapsed ? summary : "Search"}
        </p>
        <button
          type="button"
          className="btn btn-ghost btn-sm shrink-0"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((current) => !current)}
        >
          {collapsed ? "Show search" : "Hide search"}
        </button>
      </div>
      {!collapsed && (
        <div className="border-t border-base-300 p-3">
          <BusRouteInfoForm
            onSubmit={onSubmit}
            searchType={searchType}
            searchFor={searchFor}
            radius={radius}
          />
        </div>
      )}
    </section>
  );
}
