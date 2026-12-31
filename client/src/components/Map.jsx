import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';

const Map = ({ coordinates: [lng, lat] }) => {
  const { isLoaded } = useLoadScript({ googleMapsApiKey: import.meta.env.VITE_API_KEY });

  if (!isLoaded) return <p>Loading...</p>;

  return (
    <GoogleMap zoom={14} center={{ lat, lng }} mapContainerClassName='map-container'>
      <Marker position={{ lat, lng }} />
    </GoogleMap>
  );
};

export default Map;
