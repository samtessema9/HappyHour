import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import { formatDays, formatHours } from '../utils/happyHours'
import FavoriteButton from './FavoriteButton'
import VenuePhoto from './VenuePhoto'

const VenueCard = ({ venue }) => {
  const [happyHour] = venue.happyHours

  return (
    <Card variant="outlined" sx={{ position: 'relative', height: '100%' }}>
      <CardActionArea
        component={Link}
        to={`/venues/${venue._id}`}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'start' }}
      >
        <VenuePhoto src={venue.img} sx={{ width: '100%', aspectRatio: '16 / 9' }} />
        <Box sx={{ p: 2 }}>
          <Typography variant="h3" component="h2" gutterBottom>
            {venue.name}
          </Typography>
          <Typography sx={{ fontWeight: 600 }}>{formatHours(happyHour)}</Typography>
          <Typography variant="body2" color="text.secondary">
            {formatDays(happyHour.days)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {venue.address}
          </Typography>
        </Box>
      </CardActionArea>
      <FavoriteButton venue={venue} sx={{ position: 'absolute', top: 8, right: 8 }} />
    </Card>
  )
}

export default VenueCard
