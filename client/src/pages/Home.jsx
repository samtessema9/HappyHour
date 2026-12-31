import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Fab from '@mui/material/Fab'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import ListIcon from '@mui/icons-material/FormatListBulleted'
import MapIcon from '@mui/icons-material/MapOutlined'
import Message from '../components/Message'
import SearchFilters from '../components/SearchFilters'
import VenueGrid from '../components/VenueGrid'
import VenueMap from '../components/VenueMap'
import { useVenueSearch } from '../hooks/useVenueSearch'
import { formatTime } from '../utils/happyHours'

const TITLES = { near: 'Happy hours near you', all: 'Happy hours everywhere' }

// List and map side by side on wide screens, one at a time with a button on phones.
const ListAndMap = ({ venues, filters, setFilters }) => {
  const isWide = useMediaQuery((theme) => theme.breakpoints.up('md'))
  const list = <VenueGrid venues={venues} dealType={filters.deal} />

  if (isWide) {
    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 3, alignItems: 'start' }}>
        {list}
        <Box sx={{ position: 'sticky', top: 88, height: 'calc(100vh - 112px)', borderRadius: 1, overflow: 'hidden' }}>
          <VenueMap venues={venues ?? []} />
        </Box>
      </Box>
    )
  }

  const isMap = filters.view === 'map'
  return (
    <>
      {isMap ? (
        <Box sx={{ height: '65vh', borderRadius: 1, overflow: 'hidden' }}>
          <VenueMap venues={venues ?? []} />
        </Box>
      ) : (
        list
      )}
      <Fab
        variant="extended"
        color="primary"
        onClick={() => setFilters({ view: isMap ? 'list' : 'map' }, { replace: true })}
        sx={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', gap: 1 }}
      >
        {isMap ? <ListIcon /> : <MapIcon />}
        {isMap ? 'List' : 'Map'}
      </Fab>
    </>
  )
}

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
  return <ListAndMap venues={venues} filters={filters} setFilters={setFilters} />
}

// "52 places with a happy hour that starts by 3 PM and goes until 7 PM or later", or null without a time search.
const describeTimes = ({ when, startsBy, until }, count) => {
  if (when !== 'pick' || !count || !(startsBy || until)) return null
  const parts = [
    startsBy && `starts by ${formatTime(Number(startsBy))}`,
    until && `goes until ${formatTime(Number(until))} or later`,
  ]
  return `${count} ${count === 1 ? 'place' : 'places'} with a happy hour that ${parts.filter(Boolean).join(' and ')}`
}

const Home = () => {
  const search = useVenueSearch()
  const { filters, setFilters, results } = search
  const isLaterOnly = results.data?.isLaterOnly && results.data.venues.length > 0

  const timesFound = describeTimes(filters, results.data?.venues.length)

  return (
    <Stack spacing={3}>
      <title>HappyHour</title>
      <Typography variant="h1">{TITLES[filters.place] ?? `Happy hours in ${filters.place}`}</Typography>
      <SearchFilters filters={filters} onChange={setFilters} when={isLaterOnly ? 'any' : filters.when} />
      {isLaterOnly && <Typography>No matches on right now. Here are the others.</Typography>}
      {timesFound && <Typography role="status">{timesFound}</Typography>}
      <Results {...search} />
    </Stack>
  )
}

export default Home
