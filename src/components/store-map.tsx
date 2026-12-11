"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import type { Map as MapboxMap } from "mapbox-gl";
import { useEffect, useRef } from "react";
import { STORE_ACCESS, STORE_LOCATION, STORE_NAME } from "@/lib/store";
import styles from "@/style/store-map.module.css";

const MARKER_COLOR = "#ba2620";
const MAP_ZOOM = 15.5;

const accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

function createPopupContent(): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = styles.popup;

  const title = document.createElement("strong");
  title.textContent = STORE_NAME;

  const access = document.createElement("span");
  access.textContent = STORE_ACCESS;

  wrapper.append(title, access);
  return wrapper;
}

export default function StoreMap({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!accessToken || !container) return;

    let map: MapboxMap | undefined;
    let cancelled = false;

    void import("mapbox-gl").then(({ default: mapboxgl }) => {
      if (cancelled) return;

      map = new mapboxgl.Map({
        accessToken,
        container,
        style: "mapbox://styles/mapbox/streets-v12",
        center: STORE_LOCATION,
        zoom: MAP_ZOOM,
        language: "ja",
        cooperativeGestures: true,
        attributionControl: true,
      });

      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

      const popup = new mapboxgl.Popup({ offset: 28, closeButton: false }).setDOMContent(createPopupContent());

      new mapboxgl.Marker({ color: MARKER_COLOR })
        .setLngLat(STORE_LOCATION)
        .setPopup(popup)
        .addTo(map);
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  if (!accessToken) {
    return (
      <div className={`${styles.map} ${styles.fallback} ${className ?? ""}`}>
        <p>地図を読み込めませんでした</p>
      </div>
    );
  }

  return (
    <div className={`${styles.map} ${className ?? ""}`}>
      <div ref={containerRef} className={styles.canvas} role="region" aria-label="店舗の地図" />
    </div>
  );
}
