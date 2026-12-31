import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { PrimaryContext } from '../context/PrimaryContext';
import Map from '../components/Map';
import { formatDays, formatHours } from '../utils/happyHours';

const Details = () => {
  const { currentVenue } = useContext(PrimaryContext);

  if (!currentVenue._id) return <Navigate to="/" />;

  return (
    <div id="details">
      <div id="info">
        {currentVenue.img && <img src={currentVenue.img} alt="" referrerPolicy="no-referrer" />}
        <h1>{currentVenue.name}</h1>
        {currentVenue.happyHours.map((happyHour, index) => (
          <p key={index}>{formatDays(happyHour.days)}, {formatHours(happyHour)}</p>
        ))}
        <p>{currentVenue.address}</p>
        {currentVenue.menuUrl && <a href={currentVenue.menuUrl} target="_blank" rel="noreferrer">Menu</a>}
      </div>
      <Map coordinates={currentVenue.location.coordinates} />
    </div>
  );
};

export default Details;
