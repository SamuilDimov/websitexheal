"use client";

import { useEffect, useRef, useState } from "react";
import { Map, NavigationControl, AttributionControl, setWorkerUrl, type GeoJSONSource } from "maplibre-gl";
import { isConnected, type Bounds, type ClinicSummary } from "@/lib/clinics";
import { workerUrl } from "@/data/map-assets.json";

const STYLE = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/positron";
setWorkerUrl(workerUrl);

type Props = { clinics: ClinicSummary[]; selected: ClinicSummary | undefined; bounds: Bounds | null; onSelect: (slug: string) => void; onMove: (bounds: Bounds) => void; onError: () => void };

export default function ClinicMap(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const callbacks = useRef(props);
  const [ready, setReady] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  useEffect(() => { callbacks.current = props; }, [props]);

  useEffect(() => {
    if (!container.current) return;
    let map: Map;
    try {
      map = new Map({ container: container.current, style: STYLE, center: [8, 48], zoom: 3, attributionControl: false, cooperativeGestures: true });
    } catch { callbacks.current.onError(); return; }
    mapRef.current = map;
    map.addControl(new NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new AttributionControl({ compact: true }), "bottom-right");
    const timer = window.setTimeout(() => { if (!map.loaded()) callbacks.current.onError(); }, 20000);
    map.on("error", () => { if (!map.isStyleLoaded()) callbacks.current.onError(); });
    map.on("load", () => {
      window.clearTimeout(timer);
      map.addSource("clinics", { type: "geojson", data: { type: "FeatureCollection", features: [] }, cluster: true, clusterMaxZoom: 13, clusterRadius: 45 });
      map.addLayer({ id: "clinic-clusters", type: "circle", source: "clinics", filter: ["has", "point_count"], paint: { "circle-color": "#4764ff", "circle-radius": ["step", ["get", "point_count"], 22, 20, 28], "circle-stroke-width": 3, "circle-stroke-color": "#ffffff" } });
      if (map.getStyle().glyphs) map.addLayer({ id: "clinic-counts", type: "symbol", source: "clinics", filter: ["has", "point_count"], layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Regular"], "text-size": 14 }, paint: { "text-color": "#ffffff" } });
      map.addLayer({ id: "clinic-points", type: "circle", source: "clinics", filter: ["!", ["has", "point_count"]], paint: { "circle-color": ["case", ["get", "connected"], "#22735b", "#4764ff"], "circle-radius": 10, "circle-stroke-color": "#ffffff", "circle-stroke-width": 3 } });
      map.addLayer({ id: "clinic-selected", type: "circle", source: "clinics", filter: ["==", ["get", "slug"], ""], paint: { "circle-radius": 17, "circle-color": "rgba(71,100,255,0.12)", "circle-stroke-color": "#141933", "circle-stroke-width": 2 } });
      setReady(true);
    });
    map.on("sourcedata", (event) => {
      if (event.sourceId === "clinics" && event.isSourceLoaded) setDataReady(true);
    });
    map.on("click", "clinic-clusters", async (event) => {
      const feature = event.features?.[0];
      if (!feature || feature.geometry.type !== "Point") return;
      try {
        const zoom = await (map.getSource("clinics") as GeoJSONSource).getClusterExpansionZoom(Number(feature.properties.cluster_id));
        map.easeTo({ center: feature.geometry.coordinates as [number, number], zoom }, { originalEvent: event.originalEvent });
      } catch { /* A new search may have replaced this cluster. */ }
    });
    map.on("click", "clinic-points", (event) => {
      const slug = event.features?.[0]?.properties.slug;
      if (typeof slug === "string") callbacks.current.onSelect(slug);
    });
    for (const layer of ["clinic-clusters", "clinic-points"]) {
      map.on("mouseenter", layer, () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", layer, () => { map.getCanvas().style.cursor = ""; });
    }
    map.on("moveend", (event) => {
      // Programmatic fits and selection pans do not ask to rerun the search.
      if (!event.originalEvent) return;
      const bounds = map.getBounds();
      const wrap = (n: number) => ((n + 180) % 360 + 360) % 360 - 180;
      const wide = bounds.getEast() - bounds.getWest() >= 360;
      callbacks.current.onMove([wide ? -180 : wrap(bounds.getWest()), Math.max(-90, bounds.getSouth()), wide ? 180 : wrap(bounds.getEast()), Math.min(90, bounds.getNorth())]);
    });
    const resize = new ResizeObserver(() => map.resize());
    resize.observe(container.current);
    return () => { window.clearTimeout(timer); resize.disconnect(); map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource("clinics") as GeoJSONSource).setData({ type: "FeatureCollection", features: props.clinics.map((clinic) => ({ type: "Feature", id: clinic.id, geometry: { type: "Point", coordinates: clinic.coordinates }, properties: { slug: clinic.slug, connected: isConnected(clinic) } })) });
    if (props.bounds) {
      const [w, s, e, n] = props.bounds;
      // These bounds describe the viewport itself. Padding here would zoom out
      // every time someone uses “Search this area”.
      map.fitBounds([[w, s], [e < w ? e + 360 : e, n]], { padding: 0, duration: 0 });
    } else if (props.clinics.length) {
      const lng = props.clinics.map((c) => c.coordinates[0]), lat = props.clinics.map((c) => c.coordinates[1]);
      map.fitBounds([[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]], { padding: 60, maxZoom: 12, duration: 0 });
    }
  }, [props.clinics, props.bounds, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setFilter("clinic-selected", ["==", ["get", "slug"], props.selected?.slug ?? ""]);
    if (props.selected) map.easeTo({ center: props.selected.coordinates, zoom: Math.max(map.getZoom(), 12), duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500 });
  }, [props.selected, ready]);

  return <div ref={container} className="clinic-map-canvas" role="region" aria-label="Interactive clinic map. All providers are also available in the results list." data-map-ready={ready && dataReady} />;
}
