'use client'

import 'leaflet/dist/leaflet.css'
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css'
import L from 'leaflet'
import '@geoman-io/leaflet-geoman-free'
import area from '@turf/area'
import { CircleMarker, MapContainer, Polygon, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { useEffect, useRef } from 'react'

export type Geo = { type: 'Polygon'; coordinates: number[][][] }
const toHa = (f: GeoJSON.Feature) => Math.round((area(f) / 10000) * 1000) / 1000

// Terbang ke titik lokasi lahan (data lapangan) sebelum menggambar batas
function FlyPoint({ to }: { to: { lat: number; lng: number; n: number } | null }) {
  const map = useMap()
  useEffect(() => { if (to) map.flyTo([to.lat, to.lng], 18, { duration: 0.8 }) // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to?.n])
  return null
}

// Mode gambar petak baru (Geoman). Selesai = klik titik pertama / dobel klik.
function DrawTool({ onDrawn }: { onDrawn: (g: Geo, ha: number) => void }) {
  const map = useMap()
  const cb = useRef(onDrawn); cb.current = onDrawn
  useEffect(() => {
    const onCreate = (e: { layer: L.Layer }) => {
      const f = (e.layer as L.Polygon).toGeoJSON() as GeoJSON.Feature
      map.removeLayer(e.layer)
      cb.current(f.geometry as Geo, toHa(f))
    }
    map.on('pm:create', onCreate as never)
    map.pm.enableDraw('Polygon', { snappable: true, finishOn: 'dblclick', templineStyle: { color: '#ffeb3b' }, hintlineStyle: { color: '#ffeb3b', dashArray: '5 5' }, pathOptions: { color: '#ffeb3b' } } as never)
    return () => { map.off('pm:create', onCreate as never); map.pm.disableDraw() }
  }, [map])
  return null
}

// Mode edit batas satu petak: titik sudut bisa digeser, ditambah (klik tengah garis), dihapus (klik kanan).
function EditTool({ rings, onChange }: { rings: [number, number][]; onChange: (g: Geo, ha: number) => void }) {
  const map = useMap()
  const cb = useRef(onChange); cb.current = onChange
  useEffect(() => {
    const layer = L.polygon(rings, { color: '#ffeb3b', weight: 3, fillColor: '#ffeb3b', fillOpacity: 0.15, dashArray: '6 4' }).addTo(map)
    layer.pm.enable({ allowSelfIntersection: false })
    const emit = () => { const f = layer.toGeoJSON() as GeoJSON.Feature; cb.current(f.geometry as Geo, toHa(f)) }
    emit()
    layer.on('pm:edit', emit); layer.on('pm:vertexadded', emit); layer.on('pm:vertexremoved', emit)
    return () => { layer.pm.disable(); map.removeLayer(layer) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])
  return null
}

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
    if (p && p.rings.length) map.flyToBounds(L.latLngBounds(p.rings), { padding: [60, 60], maxZoom: 18, duration: 0.8 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.n])
  return null
}

export default function DashMap({ plots, onPick, boundary = null, focus = null, mode = 'view', editId = null, onDrawn, onEditChange, flyTo = null, titik = [] }: {
  plots: MapPlot[]; onPick: (id: string) => void; boundary?: [number, number][] | null; focus?: { id: string; n: number } | null
  mode?: 'view' | 'draw' | 'edit'; editId?: string | null; onDrawn?: (g: Geo, ha: number) => void; onEditChange?: (g: Geo, ha: number) => void
  flyTo?: { lat: number; lng: number; n: number } | null; titik?: { lat: number; lng: number; label: string; aktif?: boolean }[]
}) {
  const editing = mode === 'edit' ? plots.find((p) => p.id === editId) ?? null : null
  return (
    <MapContainer center={[-8.48, 115.21]} zoom={16} maxZoom={20} style={{ height: "100%", width: "100%", borderRadius: 12 }} scrollWheelZoom>
      <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" maxNativeZoom={18} maxZoom={20} attribution="Esri" />
      <Fit plots={plots} boundary={boundary} />
      <Focus plots={plots} focus={focus} />
      {boundary && boundary.length > 2 && <Polygon positions={boundary} pathOptions={{ color: '#ff3b30', weight: 2, dashArray: '6 5', fillOpacity: 0.05 }} interactive={false} />}
      <FlyPoint to={flyTo} />
      {titik.map((t, i) => <CircleMarker key={i} center={[t.lat, t.lng]} radius={t.aktif ? 9 : 6} interactive={mode === 'view'} pathOptions={{ color: t.aktif ? '#ffeb3b' : '#fff', weight: 2, fillColor: '#ffeb3b', fillOpacity: t.aktif ? 0.9 : 0.5 }}><Tooltip direction="top">{t.label}</Tooltip></CircleMarker>)}
      {mode === 'draw' && onDrawn && <DrawTool onDrawn={onDrawn} />}
      {editing && onEditChange && <EditTool key={editing.id} rings={editing.rings} onChange={onEditChange} />}
      {plots.filter((p) => !(editing && p.id === editing.id)).map((p) => (
        <Polygon key={p.id + p.color + p.selected + mode} positions={p.rings} interactive={mode === 'view'}
          pathOptions={{ color: p.selected ? '#ffeb3b' : '#fff', weight: p.selected ? 4 : 1, opacity: p.selected ? 1 : 0.6, fillColor: p.color, fillOpacity: 0.6 }}
          eventHandlers={{ click: () => { if (mode === 'view') onPick(p.id) } }}>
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
