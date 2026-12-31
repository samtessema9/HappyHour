import { useContext } from 'react';
import { PrimaryContext } from '../context/PrimaryContext';
import { useQuery } from '@tanstack/react-query';
import './index.css'
import VenueCard from '../components/Card';
import { api } from '../api';
import Filter from '../components/Filter';


const Home = () => {
    const {venues, setVenues} = useContext(PrimaryContext)

    const getVenues = useQuery({
        queryKey: ['venues'],
        queryFn: async () => {
            const venues = await api('/venues')
            setVenues(venues)
            return venues
        }
    })

    if (getVenues.isLoading) {
        return (
            <>
                <h3>Loading...</h3>
                <Filter />
            </>
        )

    }  

    return ( 
        <div id="container">
            <div id="search">
                <h4></h4>
            </div>
            <div id="cards">
                {venues.map(venue => {
                    return <VenueCard venue={venue} key={venue._id}/>
                })}
            </div>
            <Filter />
        </div>
     );
}
 
export default Home;
