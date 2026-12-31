import { useState, useContext } from 'react';
import { PrimaryContext } from '../context/PrimaryContext';
import { useMutation } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { api } from '../api';

const formatTime = (time) => dayjs(`2000-01-01T${time}`).format('h:mma');

const Filter = () => {
    const { setVenues } = useContext(PrimaryContext);

    const [formData, setFormData] = useState({
        startTime: '',
        endTime: '',
        rating: '',
        distance: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const getLocation = () =>
        new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
                ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
                reject
            );
        });

    const requestFilteredVenues = useMutation({
        mutationFn: async () => {
            const { startTime, endTime, rating, distance } = formData;
            const body = {
                ...(startTime && { startTime: formatTime(startTime) }),
                ...(endTime && { endTime: formatTime(endTime) }),
                ...(rating && { rating }),
                ...(distance && { distance, userLocation: await getLocation() }),
            };
            return api('/venues/filter', { method: 'POST', body });
        },
        onSuccess: setVenues,
    });

    const handleApplyFilters = () => requestFilteredVenues.mutate();

    return (
        <div id='filters'>
            <div className="filter-group">
                <label htmlFor="startTime">Start Time:</label>
                <input 
                    type="time" 
                    id="startTime" 
                    name="startTime"
                    onChange={handleChange}
                />
            </div>
            <div className="filter-group">
                <label htmlFor="endTime">End Time:</label>
                <input 
                    type="time" 
                    id="endTime" 
                    name='endTime'
                    onChange={handleChange}
                />
            </div>
            <div className="filter-group">
                <label htmlFor="rating">Rating:</label>
                <select id="rating" name='rating' onChange={handleChange}>
                    <option value="">Any</option>
                    <option value="1">1 star</option>
                    <option value="2">2 stars</option>
                    <option value="3">3 stars</option>
                    <option value="4">4 stars</option>
                    <option value="5">5 stars</option>
                </select>
            </div>
            <div className="filter-group">
                <label htmlFor="distance">Distance(miles) :</label>
                <input 
                    type="number" 
                    id="distance" 
                    step="5" 
                    name='distance'
                    onChange={handleChange}
                />
            </div>
            <button 
                type="button"
                onClick={handleApplyFilters}
            >
                Apply Filters
            </button>
            {requestFilteredVenues.isError && <p>Error loading venues.</p>}
            {requestFilteredVenues.isPending && <p>Loading...</p>}
            {requestFilteredVenues.isSuccess && (
                <div>
                    {requestFilteredVenues.data.length === 0 ? (
                        <p>No matching venues found.</p>
                    ) : (
                        <p>{requestFilteredVenues.data.length} venues found</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default Filter;