"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { MapPin, Search, LocateFixed, List, Map as MapIcon, X, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { boundsOverlap, clinicPath, clinicTypes, filterClinics, parseBounds, type Bounds, type ClinicRegion, type ClinicSummary } from "@/lib/clinics";
import ClinicStatus from "@/components/clinics/ClinicStatus";
import { marketingEvent } from "@/lib/marketing-events";

const ClinicMap = dynamic(() => import("@/components/clinics/ClinicMap"), { ssr: false, loading: () => <p className="clinic-map-message">Loading map…</p> });
type Filters = { query: string; country: string; type: string; service: string; connected: boolean; bounds: Bounds | null; selected: string };
const EMPTY: Filters = { query: "", country: "", type: "", service: "", connected: false, bounds: null, selected: "" };

export default function ClinicExplorer({ initial, regions, services, defaultCountry = "", defaultQuery = "", connectedOnly = false }: { initial: ClinicSummary[]; regions: ClinicRegion[]; services: string[]; defaultCountry?: string; defaultQuery?: string; connectedOnly?: boolean }) {
  const defaults = useMemo(() => ({ ...EMPTY, country: defaultCountry, query: defaultQuery, connected: connectedOnly }), [defaultCountry, defaultQuery, connectedOnly]);
  const [filters, setFilters] = useState<Filters>(defaults);
  const [query, setQuery] = useState(defaultQuery);
  const [moreFilters, setMoreFilters] = useState(connectedOnly);
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [facetsLoaded, setFacetsLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState("");
  const [mapVisible, setMapVisible] = useState(false);
  const [mapEnabled, setMapEnabled] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pendingBounds, setPendingBounds] = useState<Bounds | null>(null);
  const [pageSize, setPageSize] = useState(24);
  const cache = useRef(new globalThis.Map<string, ClinicSummary[]>());
  const sequence = useRef(0);
  const previewRef = useRef<HTMLElement>(null);
  const mounted = useRef(true);
  const restoreFocus = useRef<HTMLElement | null>(null);

  const load = useCallback(async (next: Filters) => {
    const request = ++sequence.current;
    setLoading(true);
    setFacetsLoaded(false);
    setError(false);
    const candidates = regions.filter((r) => (!next.country || r.slug === next.country) && (!next.bounds || boundsOverlap(r.bounds, next.bounds)));
    try {
      // Country shards keep the global catalogue out of the initial client bundle.
      // Fetch at most four concurrently when an explicit global search needs them.
      for (let i = 0; i < candidates.length; i += 4) {
        await Promise.all(candidates.slice(i, i + 4).map(async (region) => {
          if (cache.current.has(region.slug)) return;
          const response = await fetch(region.file, { signal: AbortSignal.timeout(15000) });
          if (!response.ok) throw new Error("Catalogue unavailable");
          const entries: ClinicSummary[] = await response.json();
          if (!Array.isArray(entries)) throw new Error("Invalid catalogue response");
          cache.current.set(region.slug, entries);
        }));
        if (request !== sequence.current || !mounted.current) return;
      }
      if (request !== sequence.current || !mounted.current) return;
      const records = Array.from(new globalThis.Map([...initial, ...Array.from(cache.current.values()).flat()].map((c) => [c.id, c])).values());
      setData(records);
      setFacetsLoaded(true);
      marketingEvent({ event: "clinic_search_completed", result_count: filterClinics(records, next).length, connected_only: next.connected });
    } catch {
      if (request === sequence.current && mounted.current) setError(true);
    } finally {
      if (request === sequence.current && mounted.current) setLoading(false);
    }
  }, [regions, initial]);

  useEffect(() => {
    mounted.current = true;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const restore = () => {
      const params = new URLSearchParams(window.location.search);
      const country = params.get("country") === "all" ? "" : params.get("country") ?? defaults.country;
      const type = params.get("type") ?? "";
      const service = params.get("service") ?? "";
      const next = { ...defaults, query: window.history.state?.clinicQuery ?? (params.has("country") && country !== defaults.country ? "" : defaults.query),
        country: regions.some((r) => r.slug === country) ? country : "", type: type in clinicTypes ? type : "",
        service: services.includes(service) ? service : "", connected: params.has("connected") ? params.get("connected") === "1" : defaults.connected,
        bounds: parseBounds(params.get("bounds")), selected: params.get("selected")?.slice(0, 120) ?? "" };
      setFilters(next); setQuery(next.query); setPendingBounds(null); setPageSize(24);
      setMoreFilters(Boolean(next.type || next.connected));
      void load(next);
    };
    const resize = () => { if (desktop.matches) setMapEnabled(true); };
    const frame = requestAnimationFrame(() => { restore(); resize(); });
    window.addEventListener("popstate", restore);
    desktop.addEventListener("change", resize);
    return () => { mounted.current = false; cancelAnimationFrame(frame); window.removeEventListener("popstate", restore); desktop.removeEventListener("change", resize); };
  }, [defaults, regions, services, load]);

  const { query: appliedQuery, country, type, service, connected, bounds } = filters;
  const results = useMemo(() => filterClinics(data, { query: appliedQuery, country, type, service, connected, bounds }), [data, appliedQuery, country, type, service, connected, bounds]);
  // Count facets only after all relevant country shards are available. Selected
  // zero-result values remain selectable so visitors can recover or use Back.
  const facetsReady = !loading && !error && facetsLoaded;
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const clinic of filterClinics(data, { query: appliedQuery, country, service, connected, bounds })) counts[clinic.type] = (counts[clinic.type] || 0) + 1;
    return counts;
  }, [data, appliedQuery, country, service, connected, bounds]);
  const serviceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const clinic of filterClinics(data, { query: appliedQuery, country, type, connected, bounds })) for (const value of clinic.services) counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, [data, appliedQuery, country, type, connected, bounds]);
  const selected = data.find((c) => c.slug === filters.selected);
  const selectedSlug = selected?.slug;
  const visibleCount = Math.max(pageSize, results.findIndex((clinic) => clinic.slug === selectedSlug) + 1);
  useLayoutEffect(() => {
    if (!selectedSlug) return;
    previewRef.current?.focus({ preventScroll: true });
    document.querySelector(`[data-clinic-slug="${CSS.escape(selectedSlug)}"]`)?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [selectedSlug]);
  const hasFilters = Boolean(appliedQuery || country || type || service || connected || bounds);
  const extraFilterCount = Number(Boolean(type)) + Number(connected);
  const update = (changes: Partial<Filters>, search = true) => {
    const next = { ...filters, ...changes };
    setFilters(next); setPageSize(24); setPendingBounds(null);
    const url = new URL(window.location.href);
    for (const key of ["country", "type", "service", "connected", "bounds", "selected"]) url.searchParams.delete(key);
    if (next.country) url.searchParams.set("country", next.country);
    else if (defaults.country) url.searchParams.set("country", "all");
    if (next.type) url.searchParams.set("type", next.type);
    if (next.service) url.searchParams.set("service", next.service);
    if (next.connected) url.searchParams.set("connected", "1");
    if (connectedOnly && !next.connected) url.searchParams.set("connected", "0");
    if (next.bounds) url.searchParams.set("bounds", next.bounds.map((n) => n.toFixed(3)).join(","));
    if (next.selected) url.searchParams.set("selected", next.selected);
    // Free text stays in this tab's history state, never in URLs or telemetry.
    window.history.pushState({ ...window.history.state, clinicQuery: next.query }, "", url);
    if (search) void load(next);
  };
  const select = (slug: string) => {
    restoreFocus.current = document.activeElement as HTMLElement;
    update({ selected: slug }, false);
  };
  const closePreview = () => { update({ selected: "" }, false); restoreFocus.current?.focus({ preventScroll: true }); };
  const reset = () => { setQuery(""); setMoreFilters(false); update(EMPTY); };

  const locate = () => {
    if (!navigator.geolocation) { setNotice("Location is unavailable in this browser. Search for a city instead."); return; }
    setNotice("Finding your area…");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (!mounted.current) return;
      // Use only a coarse area for searching. Precise coordinates are not stored.
      const lng = Math.round(coords.longitude * 10) / 10, lat = Math.round(coords.latitude * 10) / 10;
      const wrap = (n: number) => ((n + 180) % 360 + 360) % 360 - 180;
      setQuery(""); update({ query: "", country: "", bounds: [wrap(lng - .2), Math.max(-90, lat - .2), wrap(lng + .2), Math.min(90, lat + .2)] });
      setNotice("Showing your area. Your exact location is not saved.");
    }, () => { if (mounted.current) setNotice("Location wasn't available. Search for a city instead."); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  };

  return <section className="clinic-explorer" aria-label="Find providers">
    <form className="clinic-toolbar" onSubmit={(event) => { event.preventDefault(); update({ query, bounds: null }); }}>
      <div className="clinic-search"><Search size={20} aria-hidden="true" /><label htmlFor="clinic-query" className="sr-only">Search by provider, place or service</label><input id="clinic-query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="City, provider or service" maxLength={100} /><button type="submit" className="x-btn x-btn--primary">Search</button></div>
      <div className="clinic-filters">
        <label><span id="clinic-country-label">Country</span><select aria-labelledby="clinic-country-label" value={filters.country} onChange={(e) => { setQuery(""); update({ country: e.target.value, bounds: null, query: "" }); }}><option value="">All countries</option>{regions.map((r) => <option key={r.slug} value={r.slug}>{r.name} ({r.count})</option>)}</select></label>
        <label><span id="clinic-service-label">Service</span><select aria-labelledby="clinic-service-label" value={filters.service} onChange={(e) => update({ service: e.target.value })}><option value="">All services</option>{services.map((s) => <option key={s} value={s} disabled={facetsReady && !serviceCounts[s] && service !== s}>{s}{facetsReady ? ` (${serviceCounts[s] || 0})` : ""}</option>)}</select></label>
      </div>
      <div className="clinic-filter-actions">
        <button type="button" className="clinic-location" onClick={locate}><LocateFixed size={17} aria-hidden="true" /> Use my location</button>
        <button type="button" className="clinic-location" aria-expanded={moreFilters} aria-controls="clinic-more-filters" onClick={() => setMoreFilters((open) => !open)}><SlidersHorizontal size={17} aria-hidden="true" /> More filters{extraFilterCount > 0 && ` (${extraFilterCount})`}</button>
        {hasFilters && <button type="button" className="clinic-location" onClick={reset}><X size={17} aria-hidden="true" /> Clear filters</button>}
      </div>
      <div id="clinic-more-filters" className="clinic-filters clinic-more-filters" hidden={!moreFilters}>
        <label><span id="clinic-type-label">Provider type</span><select aria-labelledby="clinic-type-label" value={filters.type} onChange={(e) => update({ type: e.target.value })}><option value="">All types</option>{Object.entries(clinicTypes).map(([id, label]) => <option key={id} value={id} disabled={facetsReady && !typeCounts[id] && type !== id}>{label}{facetsReady ? ` (${typeCounts[id] || 0})` : ""}</option>)}</select></label>
        <label className="clinic-connected-filter"><input type="checkbox" checked={filters.connected} onChange={(e) => update({ connected: e.target.checked })} /> xHeal-connected only</label>
      </div>
    </form>
    <div className="clinic-result-bar">
      <p role="status" aria-live="polite">{loading ? "Updating results…" : `${results.length} ${results.length === 1 ? "provider" : "providers"}${filters.bounds ? " in this area" : ""}`}</p>
      <div className="clinic-view-switch" role="group" aria-label="Results view">
        <button type="button" aria-pressed={!mapVisible} onClick={() => setMapVisible(false)}><List size={16} /> List</button>
        <button type="button" aria-pressed={mapVisible} onClick={() => { setMapVisible(true); setMapEnabled(true); }}><MapIcon size={16} /> Map</button>
      </div>
    </div>
    {notice && <p className="clinic-notice" role="status">{notice}</p>}
    {error && <p className="clinic-notice" role="alert">Some listings couldn’t be loaded. <button onClick={() => void load(filters)} className="underline">Try again</button></p>}
    <div className="clinic-workspace" data-view={mapVisible ? "map" : "list"}>
      <div className="clinic-results" aria-label="Provider results" aria-busy={loading}>
        <p className="t-caption text-xsecondary px-5 pt-4">Sorted A–Z</p>
        {!results.length && !loading && <div className="clinic-empty"><MapPin size={32} aria-hidden="true" /><h2 className="t-h4">No providers found.</h2><p className="t-body2 text-xsecondary">{filters.connected ? "No xHeal-connected providers here yet. Try all providers." : "Try another location or fewer filters."}</p>{filters.connected && <button type="button" className="x-btn x-btn--primary" onClick={() => update({ connected: false })}>Show all providers</button>}{filters.bounds && <button type="button" className="x-link" onClick={() => update({ bounds: null })}>Search all areas</button>}<button type="button" className={filters.connected ? "x-link" : "x-btn x-btn--primary"} onClick={reset}>Reset search</button></div>}
        <ul>{results.slice(0, visibleCount).map((clinic) => <li key={clinic.id} className="clinic-result" data-clinic-slug={clinic.slug} data-selected={clinic.slug === filters.selected}>
          <p className="t-data text-xsecondary">{clinicTypes[clinic.type]} · {clinic.city}</p>
          <h2 className="t-h4 mt-2"><Link href={clinicPath(clinic)} prefetch={false}>{clinic.name}</Link></h2>
          <p className="t-body3 text-xsecondary mt-2">{clinic.services.slice(0, 3).join(" · ")}</p>
          <div className="mt-3"><ClinicStatus clinic={clinic} /></div>
          <div className="flex gap-5 mt-4"><button type="button" className="x-link" aria-label={`Preview ${clinic.name}`} aria-pressed={clinic.slug === filters.selected} onClick={() => select(clinic.slug)}>Quick view <MapPin size={15} /></button><Link href={clinicPath(clinic)} prefetch={false} className="x-link">View profile <ArrowUpRight size={15} /></Link></div>
        </li>)}</ul>
        {results.length > visibleCount && <button type="button" className="x-btn m-5" onClick={() => setPageSize(visibleCount + 24)}>Show more results</button>}
      </div>
      <div className="clinic-map-panel">
        {mapEnabled && !mapError && <ClinicMap key={attempt} clinics={results} selected={selected} bounds={filters.bounds} onSelect={select} onMove={setPendingBounds} onError={() => setMapError(true)} />}
        {!mapEnabled && <div className="clinic-map-message"><MapIcon size={32} /><button type="button" className="x-btn x-btn--primary" onClick={() => setMapEnabled(true)}>Load map</button></div>}
        {mapError && <div className="clinic-map-message"><p>The map couldn’t load.</p><button type="button" className="x-btn" onClick={() => { setMapError(false); setAttempt((n) => n + 1); }}>Retry map</button><button type="button" className="x-link" onClick={() => setMapVisible(false)}>Browse the list</button></div>}
        {pendingBounds && <button type="button" className="clinic-area-button x-btn x-btn--primary" onClick={() => update({ bounds: pendingBounds })}>Search this area</button>}
        {!pendingBounds && filters.bounds && <button type="button" className="clinic-area-button x-btn" onClick={() => update({ bounds: null })}>Search beyond this area</button>}
        <span className="clinic-map-legend"><i /> Listed <i className="connected" /> xHeal-connected</span>
      </div>
      {selected && <aside ref={previewRef} tabIndex={-1} aria-label={`${selected.name} preview`} className="clinic-preview" onKeyDown={(event) => { if (event.key === "Escape") closePreview(); }}>
        <button type="button" className="clinic-preview-close" onClick={closePreview} aria-label="Close preview"><X size={20} /></button>
        <p className="t-data text-xsecondary">{selected.city}, {selected.country}</p><h2 className="t-h3 mt-2 pr-8">{selected.name}</h2>
        <div className="mt-3"><ClinicStatus clinic={selected} /></div><p className="t-body3 text-xsecondary mt-4">{selected.summary}</p>
        <Link href={clinicPath(selected)} prefetch={false} className="x-btn x-btn--primary mt-5">View profile <ArrowUpRight size={17} /></Link>
      </aside>}
    </div>
    <noscript><p className="clinic-notice">Open a profile or browse by country below. Enable JavaScript to use search and the map.</p></noscript>
  </section>;
}
