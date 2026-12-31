import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import { formatDays, formatHours } from '../utils/happyHours'
import FavoriteButton from './FavoriteButton'
import StatusLabel from './StatusLabel'
import VenuePhoto from './VenuePhoto'

const VenueCard = ({ venue, dealType }) => {
  // After a search by time, show a deal from a happy hour that fits it.
  // Otherwise, while something is on or coming up today, show only a deal that applies then.
  const matches = venue.happyHours.filter((happyHour) => happyHour.isMatch)
  const allDeals = (happyHours) => happyHours.flatMap((happyHour) => happyHour.deals)
  const deals = matches.length ? allDeals(matches) : (venue.status.deals ?? allDeals(venue.happyHours))
  const topDeal = deals.find(({ type }) => type === dealType) ?? deals[0]

  return (
    <Card variant="outlined" sx={{ position: 'relative', height: '100%' }}>
      <CardActionArea
        component={Link}
        to={`/venues/${venue._id}`}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'start' }}
      >
        <VenuePhoto src={venue.img} sx={{ width: '100%', aspectRatio: '16 / 9' }} />
        <StatusLabel status={venue.status} sx={{ position: 'absolute', top: 12, left: 12 }} />
        <Box sx={{ p: 2 }}>
          <Typography variant="h3" component="h2" gutterBottom>
            {venue.name}
          </Typography>
          {topDeal && (
            <Typography color="primary" sx={{ fontWeight: 600 }}>
              {topDeal.text}
            </Typography>
          )}
          {venue.happyHours.map((happyHour, index) => (
            <Typography key={index} sx={{ fontWeight: happyHour.isMatch ? 600 : undefined }}>
              {formatHours(happyHour)}
              <Typography component="span" variant="body2" color="text.secondary">
                {` · ${formatDays(happyHour.days)}`}
              </Typography>
            </Typography>
          ))}
          <Typography variant="body2" color="text.secondary">
            {venue.distance !== undefined && `${venue.distance.toFixed(1)} mi · `}
            {venue.address}
          </Typography>
        </Box>
      </CardActionArea>
      <FavoriteButton venue={venue} sx={{ position: 'absolute', top: 8, right: 8 }} />
    </Card>
  )
}

export default VenueCard
