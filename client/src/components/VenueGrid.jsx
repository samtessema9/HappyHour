import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import VenueCard from './VenueCard'

const PLACEHOLDERS = 6

// Shows placeholders while "venues" is undefined.
const VenueGrid = ({ venues, dealType }) => (
  <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))' }}>
    {venues
      ? venues.map((venue) => <VenueCard key={venue._id} venue={venue} dealType={dealType} />)
      : Array.from({ length: PLACEHOLDERS }, (_, index) => <Skeleton key={index} variant="rounded" height={280} />)}
  </Box>
)

export default VenueGrid
