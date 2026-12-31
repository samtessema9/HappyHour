import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { PrimaryContext } from '../context/PrimaryContext';
import { useMutation } from '@tanstack/react-query';
import StarRating from './Rating';
import { Card, CardMedia, CardContent, Typography, Button, IconButton } from '@mui/material';
import { TurnedInSharp as TurnedInSharpIcon } from '@mui/icons-material';
import { api } from '../api';
import './index.css'

const VenueCard = ({venue}) => {
  const {setCurrentVenue, isLoggedIn, loggedInUser, setLoggedInUser} = useContext(PrimaryContext);
  const navigate = useNavigate()


  const toggleFavorite = useMutation({
    mutationFn: () => {
      const favorites = loggedInUser.favoriteVenues;
      const favoriteVenues = favorites.includes(venue._id)
        ? favorites.filter((id) => id !== venue._id)
        : [...favorites, venue._id];
      return api(`/users/${loggedInUser._id}`, { method: 'PATCH', body: { favoriteVenues } });
    },
    onSuccess: setLoggedInUser,
  });

  const handleClick = () => {
      setCurrentVenue(venue);
      navigate('/details')
  }

  return (
    <Card >
      <CardMedia
        component="img"
        alt={venue.name}
        height="200"
        width="20"
        image={venue.img}
        referrerPolicy='no-referrer'
      />
      <CardContent>
        <Typography variant="h5" component="div">
          {venue.name}
        </Typography>
        <Typography variant="body2" component="div" color="text.secondary">
          <StarRating rating={venue.rating} />
          <p>{venue.hours.start} - {venue.hours.end}</p>
          <Button variant="text" color="primary" onClick={handleClick}>Details</Button>
          {isLoggedIn && (
            <IconButton
              color={loggedInUser.favoriteVenues.includes(venue._id) ? 'secondary' : 'default'}
              aria-label="Toggle favorite"
              onClick={() => toggleFavorite.mutate()}
            >
              <TurnedInSharpIcon />
            </IconButton>
          )}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default VenueCard;