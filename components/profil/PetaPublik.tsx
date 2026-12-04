'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { MapContainer, Polygon, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { useEffect } from 'react'

// Peta publik: batas kawasan + petak berwarna fase. Tanpa nama petani / kode petak.
export interface PetakPeta { rings: [number, number][]; color: string; label: string }

function Fit({ petak, batas }: { petak: PetakPeta[]; batas: [number, number][] | null }) {
  const map = useMap()
  useEffect(() => {
    const pts = petak.length ? petak.flatMap((p) => p.rings) : (batas ?? [])
    if (pts.length) map.fitBounds(L.latLngBounds(pts), { padding: [24, 24], maxZoom: 18 })
  }, [map, petak, batas])
  return null
}

export default function PetaPublik({ petak, batas, tampilBatas }: { petak: PetakPeta[]; batas: [number, number][] | null; tampilBatas: boolean }) {
  return (
    <MapContainer center={[-8.48, 115.21]} zoom={15} maxZoom={19} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
      <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" maxNativeZoom={18} maxZoom={19} attribution="Esri" />
      <Fit petak={petak} batas={batas} />
      {tampilBatas && batas && batas.length > 2 && <Polygon positions={batas} interactive={false} pathOptions={{ color: '#ffd54f', weight: 2, dashArray: '6 5', fillOpacity: 0.06 }} />}
      {petak.map((p, i) => (
        <Polygon key={i} positions={p.rings} pathOptions={{ color: '#fff', weight: 1, opacity: 0.7, fillColor: p.color, fillOpacity: 0.62 }}>
          <Tooltip sticky direction="top">{p.label}</Tooltip>
        </Polygon>
      ))}
    </MapContainer>
  )
}
