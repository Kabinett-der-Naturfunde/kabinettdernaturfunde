"use client";
import { useEffect, useRef } from "react";

type DBObject = {
  id: string;
  inventory_number: string;
  title: string;
  type: string;
  location: string;
  region: string;
  land: string;
  gps: string;
  status: string;
};

export default function AtlasMap({ objects, height = "420px" }: { objects: DBObject[]; height?: string }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<{ remove: () => void; fitBounds: (b: unknown, o: unknown) => void } | null>(null);
  const linkRef = useRef<HTMLLinkElement | null>(null);
  const destroyedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!mapRef.current) return;

    destroyedRef.current = false;

    // Always destroy previous instance
    if (mapInstanceRef.current) {
      try { mapInstanceRef.current.remove(); } catch {}
      mapInstanceRef.current = null;
    }

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    linkRef.current = link;

    const timer = setTimeout(() => {
      if (destroyedRef.current || !mapRef.current) return;

      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const L = require("leaflet");

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current, {
        center: [20, 10],
        zoom: 2,
        zoomControl: true,
        scrollWheelZoom: false,
        zoomAnimation: false, // disable zoom animation to prevent _leaflet_pos errors
      });

      mapInstanceRef.current = map;

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { attribution: '© <a href="https://carto.com/">CARTO</a>', subdomains: "abcd", maxZoom: 19 }
      ).addTo(map);

      const icon = L.divIcon({
        className: "",
        html: `<div style="width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,0.7);border:1px solid rgba(255,255,255,0.3);box-shadow:0 0 8px rgba(255,255,255,0.3)"></div>`,
        iconSize: [10, 10],
        iconAnchor: [5, 5],
      });

      objects.forEach((obj) => {
        if (!obj.gps) return;
        const parts = obj.gps.split(",");
        if (parts.length < 2) return;
        const lat = parseFloat(parts[0].trim());
        const lng = parseFloat(parts[1].trim());
        if (isNaN(lat) || isNaN(lng)) return;

        const locationStr = [obj.location, obj.region, obj.land].filter(Boolean).join(", ");

        L.marker([lat, lng], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family:sans-serif;min-width:180px;padding:4px 2px">
              <p style="font-size:11px;color:#999;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 4px">${obj.type || ""}</p>
              <p style="font-size:14px;font-weight:600;color:#111;margin:0 0 6px;line-height:1.3">${obj.title}</p>
              ${locationStr ? `<p style="font-size:11px;color:#666;margin:0 0 10px">${locationStr}</p>` : ""}
              <a href="/museum/${obj.inventory_number}"
                style="display:inline-block;font-size:11px;color:#fff;background:#1a1a2e;padding:5px 12px;text-decoration:none;letter-spacing:0.08em;text-transform:uppercase">
                Objekt ansehen →
              </a>
            </div>
          `, { maxWidth: 240 });
      });

      if (objects.length > 1 && !destroyedRef.current) {
        const validPoints = objects
          .filter((o) => o.gps && o.gps.split(",").length >= 2)
          .map((o) => {
            const p = o.gps.split(",");
            return [parseFloat(p[0].trim()), parseFloat(p[1].trim())] as [number, number];
          })
          .filter(([lat, lng]) => !isNaN(lat) && !isNaN(lng));
        if (validPoints.length > 0) {
          try {
            map.fitBounds(validPoints, { padding: [40, 40], animate: false });
          } catch {}
        }
      }
    }, 150);

    return () => {
      destroyedRef.current = true;
      clearTimeout(timer);
      try {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }
        if (linkRef.current?.parentNode) {
          linkRef.current.parentNode.removeChild(linkRef.current);
          linkRef.current = null;
        }
      } catch {}
    };
  }, [objects]);

  return <div ref={mapRef} style={{ height, width: "100%" }} />;
}