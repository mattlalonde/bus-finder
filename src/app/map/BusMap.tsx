"use client";

import {
  APIProvider,
  Map,
  MapCameraChangedEvent,
  MapCameraProps,
  MapMouseEvent,
  Marker,
} from "@vis.gl/react-google-maps";
import { ConfirmSearchDialog } from "./ConfirmSearchDialog";
import { DeckGLOverlay } from "./DeckGLOverlay";
import { useCallback, useMemo, useState } from "react";
import { PathLayer, ScatterplotLayer } from "@deck.gl/layers";
import { PathStyleExtension } from "@deck.gl/extensions";
import type { PickingInfo } from "@deck.gl/core";
import {
  LineData,
  LineDataItem,
  LineStop,
  isLineDataItem,
  isLineStop,
} from "@/models/LineMap";
import { LatLngPair } from "@/models/LatLngPair";
import { routeKey, visibleLineData } from "./legendRows";

export interface BusMapProps {
  lineData: LineData;
  lat: number;
  lng: number;
  radius: number;
  onSelectLocation?: ({ lat, lng }: LatLngPair) => void;
}

const INITIAL_CAMERA = {
  center: { lat: 51.517867, lng: -0.086384 },
  zoom: 15,
};

const pathStyleExtension = new PathStyleExtension({ dash: true });

type MapStop = LineStop & {
  colour: LineDataItem["colour"];
  routeKey: string;
};

function colourFor(
  line: { colour: LineDataItem["colour"]; routeKey: string },
  focusedKey: string | null
) {
  const alpha = !focusedKey || line.routeKey === focusedKey ? 255 : 70;
  return [line.colour.red, line.colour.green, line.colour.blue, alpha] as const;
}

export function BusMap({
  lineData,
  lat,
  lng,
  radius,
  hiddenKeys = [],
  focusedKey = null,
  hoveredKey = null,
  onSelectLocation,
}: BusMapProps & {
  hiddenKeys?: string[];
  focusedKey?: string | null;
  hoveredKey?: string | null;
}) {
  const [mapIsReady, setMapIsReady] = useState(false);
  const handleTilesLoaded = useCallback(() => setMapIsReady(true), []);

  const [cameraProps, setCameraProps] = useState<MapCameraProps>({
    ...INITIAL_CAMERA,
    center: { lat, lng },
  });
  const [trackedCenter, setTrackedCenter] = useState({ lat, lng });
  if (lat !== trackedCenter.lat || lng !== trackedCenter.lng) {
    setTrackedCenter({ lat, lng });
    setCameraProps((prev) => ({
      ...prev,
      center: { lat, lng },
    }));
  }
  const handleCameraChange = useCallback(
    (ev: MapCameraChangedEvent) => setCameraProps(ev.detail),
    []
  );

  const lineLayers = useMemo(() => {
    const visibleLines = visibleLineData(lineData, hiddenKeys, hoveredKey);
    const emphasisKey = hoveredKey ?? focusedKey;
    const stops: MapStop[] = visibleLines.flatMap((line) =>
      line.stops.map((stop) => ({
        ...stop,
        colour: line.colour,
        routeKey: routeKey(line),
      }))
    );

    return [
      new PathLayer<LineDataItem>({
        id: "path-layer",
        data: visibleLines,
        getPath: (line) => line.path,
        getColor: (line) =>
          colourFor(
            { colour: line.colour, routeKey: routeKey(line) },
            emphasisKey
          ),
        getWidth: 4,
        widthUnits: "pixels",
        widthMinPixels: 2,
        widthMaxPixels: 8,
        extensions: [pathStyleExtension],
        pickable: true,
        getDashArray: (line: LineDataItem) =>
          line.direction === "inbound" ? [4, 2] : [1, 0],
        dashJustified: true,
      } as ConstructorParameters<typeof PathLayer<LineDataItem>>[0]),
      new ScatterplotLayer<MapStop>({
        id: "stop-layer",
        data: stops,
        getPosition: (stop) => [stop.longitude, stop.latitude],
        getFillColor: (stop) => colourFor(stop, emphasisKey),
        getRadius: 5,
        radiusUnits: "pixels",
        pickable: true,
      }),
    ];
  }, [lineData, hiddenKeys, focusedKey, hoveredKey]);

  const radiusLayer = useMemo(() => {
    return new ScatterplotLayer<{ lat: number; lng: number }>({
      id: "radius-layer",
      data: [{ lat, lng }],
      getPosition: (p) => [p.lng, p.lat],
      getRadius: radius,
      getLineColor: [0, 0, 0, 150],
      getFillColor: [0, 0, 0, 30],
      stroked: true,
    });
  }, [lat, lng, radius]);

  const layers = useMemo(
    () => [...lineLayers, radiusLayer],
    [lineLayers, radiusLayer]
  );

  const getTooltip = useCallback(
    ({ object }: PickingInfo<LineDataItem | MapStop>) => {
      if (isLineDataItem(object)) {
        return `${object.lineName} - ${object.direction}`;
      }
      if (isLineStop(object)) {
        return `Stop: ${object.name}`;
      }
      return null;
    },
    []
  );

  const [pendingLocation, setPendingLocation] = useState<LatLngPair | null>(
    null
  );

  const onClick = (event: MapMouseEvent) => {
    if (!event.detail.latLng || !onSelectLocation) return;
    setPendingLocation({
      lat: event.detail.latLng.lat,
      lng: event.detail.latLng.lng,
    });
  };

  const confirmSearch = () => {
    if (!pendingLocation || !onSelectLocation) return;
    const next = pendingLocation;
    setPendingLocation(null);
    setCameraProps((prev) => ({
      ...prev,
      center: next,
    }));
    onSelectLocation(next);
  };

  return (
    <>
      <APIProvider
        apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string}
      >
        <Map
          className="h-full w-full"
          {...cameraProps}
          mapId={
            process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "bus-routes-map"
          }
          onTilesLoaded={handleTilesLoaded}
          onCameraChanged={handleCameraChange}
          onClick={onClick}
        >
          <Marker position={{ lat, lng }} />
          {mapIsReady && (
            <DeckGLOverlay layers={layers} getTooltip={getTooltip} />
          )}
        </Map>
      </APIProvider>
      <ConfirmSearchDialog
        open={pendingLocation !== null}
        onConfirm={confirmSearch}
        onCancel={() => setPendingLocation(null)}
      />
    </>
  );
}
