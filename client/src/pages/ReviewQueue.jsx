import { Link as RouterLink } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { api } from '../api'
import Message from '../components/Message'
import PendingVenue from '../components/PendingVenue'

const QueueItem = ({ title, details, children }) => (
  <Paper variant="outlined" sx={{ p: 2 }}>
    <Stack direction={{ sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
      <div>
        <Typography variant="h3">{title}</Typography>
        <Typography color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
          {details}
        </Typography>
      </div>
      <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
        {children}
      </Stack>
    </Stack>
  </Paper>
)

const ReviewQueue = () => {
  const queryClient = useQueryClient()
  const { data, isError, refetch } = useQuery({ queryKey: ['queue'], queryFn: () => api('/admin/queue'), staleTime: 0 })
  const dismiss = useMutation({
    mutationFn: (id) => api(`/admin/reports/${id}`, { method: 'DELETE' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['queue'] }),
  })

  if (isError && !data) return <Message title="We couldn't load the queue" action="Try again" onAction={refetch} />
  if (!data) return <Skeleton variant="rounded" height={200} />

  const { venues, reports } = data
  if (!venues.length && !reports.length) {
    return (
      <Message title="Nothing to review" action="See all happy hours" to="/">
        New venues and reported changes will show up here.
      </Message>
    )
  }

  return (
    <Stack spacing={4}>
      <title>Review queue | HappyHour</title>
      <Typography variant="h1">Review queue</Typography>
      {dismiss.isError && <Alert severity="error">{dismiss.error.message}</Alert>}
      {venues.length > 0 && (
        <Stack spacing={1.5}>
          <Typography variant="h2">New venues ({venues.length})</Typography>
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { md: '1fr 1fr' } }}>
            {venues.map((venue) => (
              <PendingVenue key={venue._id} venue={venue} />
            ))}
          </Box>
        </Stack>
      )}
      {reports.length > 0 && (
        <Stack spacing={1.5}>
          <Typography variant="h2">Reported changes</Typography>
          {reports.map(({ _id, venue, message }) => (
            <QueueItem key={_id} title={venue.name} details={message}>
              <Button onClick={() => dismiss.mutate(_id)}>Dismiss</Button>
              <Button
                variant="contained"
                component={RouterLink}
                to={`/venues/${venue._id}/edit`}
                state={{ report: { _id, message } }}
              >
                Edit venue
              </Button>
            </QueueItem>
          ))}
        </Stack>
      )}
    </Stack>
  )
}

export default ReviewQueue
