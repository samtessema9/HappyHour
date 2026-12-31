import { useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import VenueCard from '../components/Card';
import { PrimaryContext } from '../context/PrimaryContext';

const FavoriteVenues = () => {
  const { loggedInUser } = useContext(PrimaryContext);
  const favoriteIds = loggedInUser.favoriteVenues ?? [];

  const { data: favoriteVenues, isLoading, isError } = useQuery({
    queryKey: ['favoriteVenues', favoriteIds],
    queryFn: () => Promise.all(favoriteIds.map((id) => api(`/venues/${id}`))),
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isError) {
    return <div>Error loading favorite venues.</div>;
  }

  return (
    <div>
      <h2>Favorite Venues</h2>
      <div className="venue-list">
        {favoriteVenues?.map((venue) => (
          <VenueCard key={venue._id} venue={venue} />
        ))}
      </div>
    </div>
  );
};

export default FavoriteVenues;