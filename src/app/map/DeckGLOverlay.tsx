"use client";

import { DeckProps } from "@deck.gl/core";
import { GoogleMapsOverlay } from "@deck.gl/google-maps";
import { useApiIsLoaded, useMap } from "@vis.gl/react-google-maps";
import { useEffect, useMemo } from "react";

type DeckGLOverlayProps = Pick<DeckProps, "layers" | "getTooltip">;

export function DeckGLOverlay({ layers, getTooltip }: DeckGLOverlayProps) {
  const map = useMap();
  const apiIsLoaded = useApiIsLoaded();

  const overlay = useMemo(
    () => new GoogleMapsOverlay({ interleaved: true }),
    []
  );

  useEffect(() => {
    if (!map || !apiIsLoaded) return;

    overlay.setMap(map);
    return () => overlay.setMap(null);
  }, [map, apiIsLoaded, overlay]);

  useEffect(() => {
    overlay.setProps({ layers, getTooltip });
  }, [overlay, layers, getTooltip]);

  return null;
}
