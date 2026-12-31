import { Link as RouterLink } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { api } from '../api'
import { DEAL_LABELS, formatDays, formatHours } from '../utils/happyHours'
import DeleteButton from './DeleteButton'
import VenueSource from './VenueSource'

// A venue waiting for approval. Once decided it stays in place, so the next one never
// slides under a finger that is still tapping.
const PendingVenue = ({ venue }) => {
  const { _id, name, address, happyHours, menuUrl, source } = venue
  const path = `/admin/venues/${_id}`
  const approve = useMutation({ mutationFn: () => api(path, { method: 'PATCH', body: {} }) })
  const reject = useMutation({ mutationFn: () => api(path, { method: 'DELETE' }) })

  if (approve.isSuccess || reject.isSuccess) {
    return (
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography color="text.secondary">
          {approve.isSuccess ? 'Approved ' : 'Rejected '}
          {approve.isSuccess ? (
            <Link component={RouterLink} to={`/venues/${_id}`}>
              {name}
            </Link>
          ) : (
            name
          )}
        </Typography>
      </Paper>
    )
  }

  // Different hours often share the same deals.
  const deals = [...new Set(happyHours.flatMap((happyHour) => happyHour.deals.map(({ type, text }) => `${DEAL_LABELS[type]}: ${text}`)))]

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <div>
          <Typography variant="h3">{name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {address}
          </Typography>
        </div>
        <div>
          {happyHours.map((happyHour, index) => (
            <Typography key={index}>
              <strong>{formatHours(happyHour)}</strong> · {formatDays(happyHour.days)}
            </Typography>
          ))}
          {deals.map((deal) => (
            <Typography key={deal} variant="body2">
              {deal}
            </Typography>
          ))}
        </div>
        {source && <VenueSource source={source} />}
        {menuUrl && (
          <Link href={menuUrl} target="_blank" rel="noreferrer" variant="body2" sx={{ alignSelf: 'start' }}>
            Menu
          </Link>
        )}
        {approve.isError && <Alert severity="error">{approve.error.message}</Alert>}
        <Stack direction="row" spacing={1}>
          <Button variant="contained" loading={approve.isPending} onClick={() => approve.mutate()}>
            Approve
          </Button>
          <Button component={RouterLink} to={`/venues/${_id}/edit`}>
            Edit
          </Button>
          <DeleteButton label="Reject" question={`Reject ${name}?`} mutation={reject}>
            It will be removed. This can&apos;t be undone.
          </DeleteButton>
        </Stack>
      </Stack>
    </Paper>
  )
}

export default PendingVenue
