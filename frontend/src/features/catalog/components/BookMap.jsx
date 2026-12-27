import { divIcon } from 'leaflet'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import './BookMap.css'

const ownerMarkerIcon = divIcon({
  className: 'book-map-marker',
  html: '<span class="book-map-marker__dot"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function BookMap({ locations = [], loading = false, error = '' }) {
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
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Geocoding by <a href="https://www.geoapify.com/">Geoapify</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MarkerClusterGroup chunkedLoading spiderfyOnMaxZoom>
          {locations.map((location) => (
            <Marker
              key={location.ownerId}
              position={[
                location.coordinates.latitude,
                location.coordinates.longitude,
              ]}
              icon={ownerMarkerIcon}
              title="מיקום משאיל"
            />
          ))}
        </MarkerClusterGroup>
      </MapContainer>
      {loading ? (
        <p className="book-map__status" role="status">טוען משאילים...</p>
      ) : error ? (
        <p className="book-map__status book-map__status--error" role="alert">
          {error}
        </p>
      ) : locations.length === 0 ? (
        <p className="book-map__status" role="status">
          לא נמצאו משאילים עם ספרים זמינים התואמים לסינון.
        </p>
      ) : null}
    </section>
  )
}

export default BookMap
