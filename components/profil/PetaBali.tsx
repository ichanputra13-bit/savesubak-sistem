'use client'

import 'leaflet/dist/leaflet.css'
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet'
import { useRouter } from 'next/navigation'

// Peta Bali: satu titik per subak mitra (titik tengah petaknya). Ketuk = buka profil.
export interface TitikSubak { slug: string; nama: string; lat: number; lng: number; warna: string }

export default function PetaBali({ titik, tinggi = 300, hrefPrefix = '/profil/', zoom = false }: { titik: TitikSubak[]; tinggi?: number; hrefPrefix?: string; zoom?: boolean }) {
  // zoom=true: tombol +/- dan scroll aktif, awalnya diarahkan ke titik-titik (bukan seluruh Bali)
  const lat = titik.map((t) => t.lat), lng = titik.map((t) => t.lng)
  const fokus: [[number, number], [number, number]] = zoom && titik.length > 1 ? [[Math.min(...lat) - 0.03, Math.min(...lng) - 0.03], [Math.max(...lat) + 0.03, Math.max(...lng) + 0.03]] : [[-8.85, 114.43], [-8.06, 115.71]]
  const router = useRouter()
  return (
    <div style={{ height: tinggi, borderRadius: '6px 22px 6px 22px', overflow: 'hidden', border: '1px solid var(--line)' }}>
      <MapContainer bounds={fokus} style={{ height: '100%', width: '100%' }} scrollWheelZoom={zoom} zoomControl={zoom}>
        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}" attribution="Esri" />
        {titik.map((t) => (
          <CircleMarker key={t.slug} center={[t.lat, t.lng]} radius={9} pathOptions={{ color: '#fff', weight: 2, fillColor: t.warna, fillOpacity: 0.95 }}
            eventHandlers={{ click: () => router.push(`${hrefPrefix}${t.slug}`) }}>
            <Tooltip direction="top" offset={[0, -8]}>{t.nama}</Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
