const GEOCODER = 'https://nominatim.openstreetmap.org/search';

const failure = (status, message) => Object.assign(new Error(message), { status });

// Finds a US street address. Returns its map point and city.
const geocode = async (address) => {
    if (typeof address !== 'string' || !address.trim()) throw failure(400, 'Enter an address');

    const query = new URLSearchParams({ q: address, format: 'jsonv2', addressdetails: 1, countrycodes: 'us', limit: 1 });
    let results;
    try {
        // The service asks each app to identify itself.
        const response = await fetch(`${GEOCODER}?${query}`, {
            headers: { 'User-Agent': process.env.GEOCODER_USER_AGENT || 'venue-geocoder/1.0' },
            signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) throw new Error(`Geocoder answered ${response.status}`);
        results = await response.json();
    } catch (err) {
        console.error(err);
        throw failure(503, 'Address lookup is not available right now. Please try again soon.');
    }

    const [place] = results;
    const city = place?.address.city ?? place?.address.town ?? place?.address.village;
    // Without a road it matched a whole city or region, not a venue.
    if (!city || !place.address.road) {
        throw failure(400, "We couldn't find that address. Include the street, city and state, without a suite number.");
    }
    return {
        city: city.replace(/^City of /, ''),
        location: { coordinates: [Number(place.lon), Number(place.lat)] },
    };
};

module.exports = geocode;
