import React, { useEffect, useMemo, useRef, useState } from "react";
import MapView from "@arcgis/core/views/MapView";
import WebMap from "@arcgis/core/WebMap";

// NTP GEOLOKET — Volledige pagina layout met ArcGIS Online kaart
// ---------------------------------------------------------------
// - Integreert ArcGIS Online WebMap in plaats van placeholder
// - Gebruik je eigen WebMap ID vanuit ArcGIS Online
// ---------------------------------------------------------------

export default function NTPGeoLoketLayout() {
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [layersOpen, setLayersOpen] = useState(true);
  const [basemap, setBasemap] = useState("topo-vector");
  const [opacity, setOpacity] = useState(80);
  const [tool, setTool] = useState<null | "select" | "draw" | "measure">(null);
  const [coords, setCoords] = useState<string>("—");
  const [scale, setScale] = useState(2500);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const BasemapBadge = useMemo(() => {
    return (
      <span className="text-xs px-2 py-1 rounded-full bg-black/20 dark:bg-white/10 backdrop-blur-sm">
        {basemap}
      </span>
    );
  }, [basemap]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="h-14 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 bg-white/70 dark:bg-slate-900/60 backdrop-blur sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Zijbalk tonen/verbergen"
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div className="font-semibold tracking-tight flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white text-sm shadow-sm">N</span>
            <span>NTP GEOLOKET</span>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setLayersOpen((v) => !v)}
            className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700"
          >
            Lagen
          </button>
          <select
            className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            value={basemap}
            onChange={(e) => setBasemap(e.target.value)}
          >
            <option value="topo-vector">Topo</option>
            <option value="satellite">Luchtfoto</option>
            <option value="gray-vector">Grijs</option>
            <option value="dark-gray-vector">Donker</option>
          </select>
          <button
            onClick={() => setDark((v) => !v)}
            className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 grid place-items-center"
          >
            {dark ? "🌙" : "☀️"}
          </button>
        </div>
      </header>

      {/* Body grid */}
      <div className="h-[calc(100vh-3.5rem-2.5rem)] grid grid-cols-12 gap-0">
        {/* Zijbalk */}
        {sidebarOpen && (
          <aside className="col-span-12 sm:col-span-3 lg:col-span-2 border-r border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur overflow-y-auto">
            <nav className="p-3 space-y-6">
              <p className="text-sm">Navigatie en tools…</p>
            </nav>
          </aside>
        )}

        {/* Kaartvlak met ArcGIS Online */}
        <main className={`${sidebarOpen ? "col-span-12 sm:col-span-9 lg:col-span-8" : "col-span-12"} ${layersOpen ? "lg:col-span-8" : "lg:col-span-10"} relative`}>
          <ArcGISMap basemap={basemap} setCoords={setCoords} />
        </main>

        {/* Lagenpaneel */}
        {layersOpen && (
          <aside className="hidden lg:block col-span-2 border-l border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur overflow-y-auto">
            <div className="p-3">
              <p className="text-sm">Hier komen lagen en legenda…</p>
            </div>
          </aside>
        )}
      </div>

      {/* Statusbalk */}
      <footer className="h-10 border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 backdrop-blur flex items-center justify-between px-3 text-xs">
        <span>Coords: {coords}</span>
        <span>Basemap: {BasemapBadge}</span>
      </footer>
    </div>
  );
}

function ArcGISMap({ basemap, setCoords }: { basemap: string; setCoords: (val: string) => void }) {
  const mapDiv = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<MapView | null>(null);

  useEffect(() => {
    if (!mapDiv.current) return;

    const webmap = new WebMap({
      basemap,
      portalItem: {
        id: "YOUR_WEBMAP_ID_HIER" // vervang met jouw ArcGIS Online WebMap ID
      }
    });

    const view = new MapView({
      container: mapDiv.current,
      map: webmap,
      center: [5.3872, 52.1552], // Nederland
      zoom: 7
    });

    view.on("pointer-move", (evt) => {
      const pt = view.toMap({ x: evt.x, y: evt.y });
      if (pt) {
        setCoords(`${pt.longitude.toFixed(4)}, ${pt.latitude.toFixed(4)}`);
      }
    });

    viewRef.current = view;

    return () => {
      if (viewRef.current) {
        viewRef.current.destroy();
        viewRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (viewRef.current) {
      viewRef.current.map.basemap = basemap;
    }
  }, [basemap]);

  return <div ref={mapDiv} className="absolute inset-0" />;
}
