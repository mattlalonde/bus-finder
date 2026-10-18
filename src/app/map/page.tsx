import { Suspense } from "react";
import { BusMapContainer } from "./BusMapContainer";
import { BusRouteInfoFormContainer } from "./BusRouteInfoFormContainer";

export default function Map() {
  return (
    <div className="w-full flex flex-col gap-5 grow justify-items-start">
      <Suspense fallback={null}>
        <BusRouteInfoFormContainer />
      </Suspense>
      <div className="h-full min-h-96 w-full">
        <Suspense fallback={null}>
          <BusMapContainer />
        </Suspense>
      </div>
    </div>
  );
}
