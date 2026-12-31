import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { GoogleMap, InfoWindowF, MarkerF, useJsApiLoader } from '@react-google-maps/api'
import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import { formatHours, formatStatus } from '../utils/happyHours'

const FULL_SIZE = { width: '100%', height: '100%' }
const OPTIONS = { streetViewControl: false, mapTypeControl: false, fullscreenControl: false, clickableIcons: false }
const STREET_ZOOM = 15

export const hasMap = Boolean(import.meta.env.VITE_API_KEY)

const toPosition = ({ location: { coordinates } }) => ({ lng: coordinates[0], lat: coordinates[1] })

// Fills its parent, which must have a height.
const VenueMap = ({ venues }) => {
  const { isLoaded, loadError } = useJsApiLoader({ googleMapsApiKey: import.meta.env.VITE_API_KEY })
  const [map, setMap] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const selected = venues.find((venue) => venue._id === selectedId)

  // Move the map only when the venues on it change, not each time the list refreshes.
  const places = JSON.stringify(venues.map(toPosition))
  useEffect(() => {
    const positions = JSON.parse(places)
    if (!map || !positions.length) return
    if (positions.length === 1) {
      map.setCenter(positions[0])
      map.setZoom(STREET_ZOOM)
      return
    }
    const bounds = new window.google.maps.LatLngBounds()
    positions.forEach((position) => bounds.extend(position))
    map.fitBounds(bounds)
  }, [map, places])

  if (loadError) return <Alert severity="info">The map couldn&apos;t load.</Alert>
  if (!isLoaded) return <Skeleton variant="rounded" sx={FULL_SIZE} />

  return (
    <GoogleMap mapContainerStyle={FULL_SIZE} options={OPTIONS} onLoad={setMap} onClick={() => setSelectedId(null)}>
      {venues.map((venue) => (
        <MarkerF
          key={venue._id}
          position={toPosition(venue)}
          title={venue.name}
          onClick={() => setSelectedId(venue._id)}
        />
      ))}
      {selected && (
        <InfoWindowF
          key={selected._id}
          position={toPosition(selected)}
          options={{ pixelOffset: new window.google.maps.Size(0, -36) }}
          onCloseClick={() => setSelectedId(null)}
        >
          <>
            <Link component={RouterLink} to={`/venues/${selected._id}`} variant="h3">
              {selected.name}
            </Link>
            <Typography variant="body2">{selected.happyHours.map(formatHours).join(', ')}</Typography>
            <Typography variant="body2" color="text.secondary">
              {formatStatus(selected.status)}
            </Typography>
          </>
        </InfoWindowF>
      )}
    </GoogleMap>
  )
}

export default VenueMap
