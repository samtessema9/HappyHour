import { useQuery } from '@tanstack/react-query'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { api } from '../api'
import Message from '../components/Message'
import VenueGrid from '../components/VenueGrid'

const Home = () => {
  const { data: venues, isError, refetch } = useQuery({ queryKey: ['venues'], queryFn: () => api('/venues') })

  return (
    <Stack spacing={3}>
      <title>HappyHour</title>
      <Typography variant="h1">Happy hours</Typography>
      {isError && !venues ? (
        <Message title="We couldn't load happy hours" action="Try again" onAction={refetch} />
      ) : (
        <VenueGrid venues={venues} />
      )}
    </Stack>
  )
}

export default Home
