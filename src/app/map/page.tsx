import { Suspense } from "react";
import { BusMapContainer } from "./BusMapContainer";
import { BusRouteInfoFormContainer } from "./BusRouteInfoFormContainer";

export default function Map() {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-5">
      <Suspense fallback={null}>
        <BusRouteInfoFormContainer />
      </Suspense>
      <div className="flex min-h-0 w-full flex-1 flex-col">
        <Suspense fallback={null}>
          <BusMapContainer />
        </Suspense>
      </div>
    </div>
  );
}
