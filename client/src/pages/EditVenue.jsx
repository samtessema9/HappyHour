import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Skeleton from '@mui/material/Skeleton'
import { api } from '../api'
import DeleteButton from '../components/DeleteButton'
import Message from '../components/Message'
import VenueForm from '../components/VenueForm'

const EditVenue = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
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
    mutationFn: (body) => api(path, { method: 'PATCH', body }),
    onSuccess: goTo(`/venues/${id}`),
  })
  const remove = useMutation({ mutationFn: () => api(path, { method: 'DELETE' }), onSuccess: goTo('/review') })

  if (isError) return <Message title="We couldn't load that venue" action="Go to the review queue" to="/review" />
  if (!venue) return <Skeleton variant="rounded" height={400} />

  return (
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
  )
}

export default EditVenue
