'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { MapContainer, Polygon, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { useEffect } from 'react'

export interface MapPlot { id: string; label: string; rings: [number, number][]; color: string; selected: boolean }

function Fit({ plots, boundary }: { plots: MapPlot[]; boundary: [number, number][] | null }) {
  const map = useMap()
  useEffect(() => {
    const pts = plots.length ? plots.flatMap((p) => p.rings) : (boundary ?? [])
    if (pts.length) map.fitBounds(L.latLngBounds(pts), { padding: [24, 24], maxZoom: 18 })
    // hanya sekali saat jumlah petak berubah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plots.length])
  return null
}

function Focus({ plots, focus }: { plots: MapPlot[]; focus: { id: string; n: number } | null }) {
  const map = useMap()
  useEffect(() => {
    if (!focus) return
    const p = plots.find((x) => x.id === focus.id)
    if (p && p.rings.length) map.flyToBounds(L.latLngBounds(p.rings), { padding: [60, 60], maxZoom: 19, duration: 0.8 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.n])
  return null
}

export default function DashMap({ plots, onPick, boundary = null, focus = null }: { plots: MapPlot[]; onPick: (id: string) => void; boundary?: [number, number][] | null; focus?: { id: string; n: number } | null }) {
  return (
    <MapContainer center={[-8.48, 115.21]} zoom={16} style={{ height: '100%', width: '100%', borderRadius: 12 }} scrollWheelZoom>
      <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" maxZoom={19} attribution="Esri" />
      <Fit plots={plots} boundary={boundary} />
      <Focus plots={plots} focus={focus} />
      {boundary && boundary.length > 2 && <Polygon positions={boundary} pathOptions={{ color: '#ff3b30', weight: 2, dashArray: '6 5', fillOpacity: 0.05 }} interactive={false} />}
      {plots.map((p) => (
        <Polygon key={p.id + p.color + p.selected} positions={p.rings}
          pathOptions={{ color: p.selected ? '#ffeb3b' : '#fff', weight: p.selected ? 4 : 1, opacity: p.selected ? 1 : 0.6, fillColor: p.color, fillOpacity: 0.6 }}
          eventHandlers={{ click: () => onPick(p.id) }}>
          <Tooltip sticky className="sstip" direction="top" offset={[0, -8]}>
            {(() => { const [t, h, ...rest] = p.label.split('\n'); return (<>
              <div className="sstip-t"><span className="sstip-dot" style={{ background: p.color }} />{t}</div>
              {h && <div className="sstip-h">{h}</div>}
              {rest.length > 0 && <div className="sstip-b">{rest.join(' ')}</div>}
            </>) })()}
          </Tooltip>
        </Polygon>
      ))}
    </MapContainer>
  )
}
