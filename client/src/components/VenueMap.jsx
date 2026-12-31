import { useEffect } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { divIcon } from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { theme } from '../theme'
import { formatHours, formatStatus } from '../utils/happyHours'

const SEATTLE = [47.6062, -122.3321]
const STREET_ZOOM = 15

const PIN = divIcon({
  className: '',
  html: `<svg viewBox="0 0 28 38" width="28" height="38" aria-hidden="true">
    <path d="M14 1a13 13 0 0 0-13 13c0 9 13 23 13 23s13-14 13-23A13 13 0 0 0 14 1Z" fill="${theme.palette.primary.main}" stroke="#fff" stroke-width="2"/>
    <circle cx="14" cy="14" r="5" fill="#fff"/>
  </svg>`,
  iconSize: [28, 38],
  iconAnchor: [14, 37],
  popupAnchor: [0, -34],
})

// Map points are stored longitude first. Leaflet wants latitude first.
const toPosition = ({ location: { coordinates } }) => [coordinates[1], coordinates[0]]

// Moves the map only when the venues on it change, not each time the list refreshes.
const FitVenues = ({ venues }) => {
  const map = useMap()
  const places = JSON.stringify(venues.map(toPosition))

  useEffect(() => {
    const positions = JSON.parse(places)
    if (positions.length) map.fitBounds(positions, { padding: [40, 40], maxZoom: STREET_ZOOM })
  }, [map, places])

  return null
}

// Fills its parent, which must have a height.
const VenueMap = ({ venues }) => (
  // "isolate" keeps the map's own layers from covering menus and buttons.
  <Box sx={{ height: '100%', isolation: 'isolate', '& .leaflet-container': { height: '100%', font: 'inherit' } }}>
    <MapContainer center={SEATTLE} zoom={12} scrollWheelZoom={false}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      <FitVenues venues={venues} />
      {venues.map((venue) => (
        <Marker key={venue._id} position={toPosition(venue)} icon={PIN} title={venue.name} alt={venue.name}>
          <Popup>
            <Link component={RouterLink} to={`/venues/${venue._id}`} variant="h3" sx={{ '&&&': { color: 'primary.main' } }}>
              {venue.name}
            </Link>
            <Typography component="div" variant="body2">
              {venue.happyHours.map(formatHours).join(', ')}
            </Typography>
            <Typography component="div" variant="body2" color="text.secondary">
              {formatStatus(venue.status)}
            </Typography>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  </Box>
)

export default VenueMap
