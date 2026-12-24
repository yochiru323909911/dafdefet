import { MapContainer, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './BookMap.css'

function BookMap() {
  return (
    <section className="book-map" dir="ltr" aria-label="מפת ישראל">
      <MapContainer
        className="book-map__canvas"
        center={[31.5, 34.9]}
        zoom={7}
        minZoom={6}
        maxZoom={19}
        scrollWheelZoom
        zoomControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
      </MapContainer>
    </section>
  )
}

export default BookMap
