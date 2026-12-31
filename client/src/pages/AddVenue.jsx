import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import Message from '../components/Message'
import VenueForm from '../components/VenueForm'

const AddVenue = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const mutation = useMutation({
    mutationFn: (body) => api('/venues', { method: 'POST', body }),
    onSuccess: (venue) => {
      queryClient.invalidateQueries()
      if (!venue.isPending) navigate(`/venues/${venue._id}`)
    },
  })

  if (mutation.isSuccess) {
    return (
      <Message title="Thanks for the tip!" action="Add another" onAction={mutation.reset}>
        {mutation.data.name} will appear once we&apos;ve checked it.
      </Message>
    )
  }
  return <VenueForm title="Add a venue" submitLabel="Add venue" mutation={mutation} />
}

export default AddVenue
