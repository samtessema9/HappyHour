import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import { api } from '../api'
import DeleteButton from '../components/DeleteButton'
import Message from '../components/Message'
import VenueForm from '../components/VenueForm'
import VenueSource from '../components/VenueSource'

const EditVenue = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // Set when coming from a reported change. Saving the venue settles the report.
  const report = useLocation().state?.report
  const path = `/admin/venues/${id}`

  // Always starts from the saved venue, and never refreshes under someone who is typing.
  const { data: venue, isError } = useQuery({
    queryKey: ['editVenue', id],
    queryFn: () => api(path),
    gcTime: 0,
    staleTime: Infinity,
  })
  const goTo = (page) => () => {
    navigate(page)
    queryClient.invalidateQueries()
  }
  const save = useMutation({
    mutationFn: async (body) => {
      await api(path, { method: 'PATCH', body })
      if (report) await api(`/admin/reports/${report._id}`, { method: 'DELETE' })
    },
    onSuccess: goTo(venue?.isPending ? '/review' : `/venues/${id}`),
  })
  const remove = useMutation({ mutationFn: () => api(path, { method: 'DELETE' }), onSuccess: goTo('/review') })

  if (isError) return <Message title="We couldn't load that venue" action="Go to the review queue" to="/review" />
  if (!venue) return <Skeleton variant="rounded" height={400} />

  return (
    <Stack spacing={3}>
      {report && (
        <Alert severity="info" sx={{ width: '100%', maxWidth: 420, alignSelf: 'center' }}>
          Reported: {report.message}
        </Alert>
      )}
      {venue.isPending && venue.source && (
        <Box sx={{ width: '100%', maxWidth: 420, alignSelf: 'center' }}>
          <VenueSource source={venue.source} />
        </Box>
      )}
      <VenueForm
        venue={venue}
        title={venue.isPending ? 'Review venue' : 'Edit venue'}
        submitLabel={venue.isPending ? 'Approve' : 'Save and mark verified'}
        mutation={save}
        footer={
          <DeleteButton
            label={venue.isPending ? 'Reject' : 'Delete venue'}
            question={`${venue.isPending ? 'Reject' : 'Delete'} ${venue.name}?`}
            mutation={remove}
          >
            It will be removed. This can&apos;t be undone.
          </DeleteButton>
        }
      />
    </Stack>
  )
}

export default EditVenue
