import { useLocation, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import IconButton from '@mui/material/IconButton'
import Snackbar from '@mui/material/Snackbar'
import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import { api } from '../api'
import { useUser } from '../hooks/useUser'

const FavoriteButton = ({ venue, sx }) => {
  const { user, setUser } = useUser()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const isFavorite = Boolean(user?.favoriteVenues.includes(venue._id))

  const toggle = useMutation({
    mutationFn: () => api(`/users/me/favorites/${venue._id}`, { method: isFavorite ? 'DELETE' : 'PUT' }),
    onSuccess: (updatedUser) => {
      setUser(updatedUser)
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
  })

  return (
    <>
      <IconButton
        aria-label={isFavorite ? `Remove ${venue.name} from favorites` : `Add ${venue.name} to favorites`}
        aria-pressed={isFavorite}
        disabled={toggle.isPending}
        onClick={() => (user ? toggle.mutate() : navigate('/signIn', { state: { from: location } }))}
        sx={{ bgcolor: 'background.paper', color: 'primary.main', '&:hover': { bgcolor: 'background.default' }, ...sx }}
      >
        {isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
      </IconButton>
      <Snackbar
        open={toggle.isError}
        onClose={() => toggle.reset()}
        autoHideDuration={5000}
        message={toggle.error?.message}
      />
    </>
  )
}

export default FavoriteButton
