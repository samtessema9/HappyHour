import { Link as RouterLink, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { api } from '../api'
import FavoriteButton from '../components/FavoriteButton'
import Message from '../components/Message'
import ReportButton from '../components/ReportButton'
import StatusLabel from '../components/StatusLabel'
import VenueMap, { hasMap } from '../components/VenueMap'
import VenuePhoto from '../components/VenuePhoto'
import { useUser } from '../hooks/useUser'
import { DEAL_LABELS, formatDays, formatHours } from '../utils/happyHours'

const directionsUrl = ({ name, address }) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${name}, ${address}`)}`

const Venue = () => {
  const { id } = useParams()
  const { user } = useUser()
  const { data: venue, error, refetch } = useQuery({ queryKey: ['venue', id], queryFn: () => api(`/venues/${id}`) })

  if (error?.status < 500) return <Message title="We couldn't find that venue" action="See all happy hours" to="/" />
  if (error && !venue) return <Message title="We couldn't load this venue" action="Try again" onAction={refetch} />
  if (!venue) return <Skeleton variant="rounded" height={400} />

  return (
    <Box sx={{ display: 'grid', gap: { xs: 3, md: 5 }, gridTemplateColumns: { md: '1fr 1fr' }, alignItems: 'start' }}>
      <title>{`${venue.name} happy hour | HappyHour`}</title>
      <VenuePhoto src={venue.img} sx={{ width: '100%', aspectRatio: '4 / 3', borderRadius: 1 }} />
      <Stack spacing={3}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'start', justifyContent: 'space-between' }}>
          <div>
            <Typography variant="h1" gutterBottom>
              {venue.name}
            </Typography>
            <Typography color="text.secondary" gutterBottom>
              {venue.address}
            </Typography>
            <StatusLabel status={venue.status} sx={{ display: 'inline-block' }} />
          </div>
          <FavoriteButton venue={venue} sx={{ border: 1, borderColor: 'divider' }} />
        </Stack>

        <Stack spacing={2}>
          {venue.happyHours.map((happyHour, index) => (
            <div key={index}>
              <Typography variant="h3" component="p">
                {formatHours(happyHour)}
              </Typography>
              <Typography color="text.secondary">{formatDays(happyHour.days)}</Typography>
              {happyHour.deals.map((deal) => (
                <Typography key={`${deal.type}-${deal.text}`} sx={{ mt: 0.5 }}>
                  <strong>{DEAL_LABELS[deal.type]}:</strong> {deal.text}
                </Typography>
              ))}
            </div>
          ))}
        </Stack>

        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Button variant="contained" href={directionsUrl(venue)} target="_blank" rel="noreferrer">
            Directions
          </Button>
          {venue.menuUrl && (
            <Button variant="outlined" href={venue.menuUrl} target="_blank" rel="noreferrer">
              Menu
            </Button>
          )}
          {venue.website && (
            <Button variant="outlined" href={venue.website} target="_blank" rel="noreferrer">
              Website
            </Button>
          )}
        </Stack>
        {venue.phone && <Link href={`tel:${venue.phone}`}>{venue.phone}</Link>}

        <Stack direction="row" useFlexGap spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="body2" color="text.secondary">
            {venue.verifiedAt
              ? `Verified ${new Date(venue.verifiedAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}`
              : 'Not verified yet'}
          </Typography>
          <ReportButton venue={venue} />
          {user?.isAdmin && (
            <Button size="small" component={RouterLink} to={`/venues/${venue._id}/edit`}>
              Edit
            </Button>
          )}
        </Stack>
      </Stack>
      {hasMap && (
        <Box sx={{ gridColumn: '1 / -1', height: 320, borderRadius: 1, overflow: 'hidden' }}>
          <VenueMap venues={[venue]} />
        </Box>
      )}
    </Box>
  )
}

export default Venue
