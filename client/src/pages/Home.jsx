import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Message from '../components/Message'
import SearchFilters from '../components/SearchFilters'
import VenueGrid from '../components/VenueGrid'
import { useVenueSearch } from '../hooks/useVenueSearch'

const TITLES = { near: 'Happy hours near you', all: 'Happy hours everywhere' }

const Results = ({ filters, setFilters, clearFilters, position, results }) => {
  if (filters.place === 'near' && position.isError) {
    return (
      <Alert severity="info">
        We couldn&apos;t get your location. Allow location access in your browser, or choose a city above.
      </Alert>
    )
  }
  if (results.isError && !results.data) {
    return <Message title="We couldn't load happy hours" action="Try again" onAction={results.refetch} />
  }
  const venues = results.data?.venues
  if (venues?.length === 0) {
    const canWiden = filters.place !== 'all'
    return (
      <Message
        title="No happy hours match"
        action={canWiden ? 'Search all cities' : 'Clear filters'}
        onAction={canWiden ? () => setFilters({ place: 'all' }) : clearFilters}
      >
        Try another time or place, or remove a filter.
      </Message>
    )
  }
  return <VenueGrid venues={venues} dealType={filters.deal} />
}

const Home = () => {
  const search = useVenueSearch()
  const { filters, setFilters, results } = search
  const isLaterOnly = results.data?.isLaterOnly && results.data.venues.length > 0

  return (
    <Stack spacing={3}>
      <title>HappyHour</title>
      <Typography variant="h1">{TITLES[filters.place] ?? `Happy hours in ${filters.place}`}</Typography>
      <SearchFilters filters={filters} onChange={setFilters} when={isLaterOnly ? 'any' : filters.when} />
      {isLaterOnly && <Typography>No matches on right now. Here are the others.</Typography>}
      <Results {...search} />
    </Stack>
  )
}

export default Home
