import { useQuery } from '@tanstack/react-query'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { api } from '../api'
import Message from '../components/Message'
import VenueGrid from '../components/VenueGrid'

const Favorites = () => {
  const { data: venues, isError, refetch } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => api('/users/me/favorites'),
  })

  if (isError && !venues) return <Message title="We couldn't load your favorites" action="Try again" onAction={refetch} />
  if (venues?.length === 0) {
    return (
      <Message title="No favorites yet" action="Find a happy hour" to="/">
        Tap the heart on any venue to keep it here.
      </Message>
    )
  }
  return (
    <Stack spacing={3}>
      <title>Favorites | HappyHour</title>
      <Typography variant="h1">Favorites</Typography>
      <VenueGrid venues={venues} />
    </Stack>
  )
}

export default Favorites
