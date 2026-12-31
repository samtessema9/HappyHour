const asyncHandler = require('express-async-handler');
const Venues = require('../models/Venues');

const getVenues = asyncHandler(async (req, res) => {
    res.json(await Venues.find());
});

const getVenueById = asyncHandler(async (req, res) => {
    const venue = await Venues.findById(req.params.id);
    if (!venue) return res.status(404).json({ error: 'Venue not found' });
    res.json(venue);
});

const filterVenues = asyncHandler(async (req, res) => {
    const { startTime, endTime, rating, distance, userLocation } = req.body;
    const filters = {};

    if (startTime) filters['hours.start'] = { $lte: String(startTime) };
    if (endTime) filters['hours.end'] = { $gte: String(endTime) };
    if (rating) filters.rating = { $gte: Number(rating) };

    if (distance && userLocation?.lat != null && userLocation?.lon != null) {
        const lat = Number(userLocation.lat);
        const lon = Number(userLocation.lon);
        const latDegrees = Number(distance) / 69;
        const lonDegrees = latDegrees / Math.cos(lat * (Math.PI / 180));

        filters['address.lat'] = { $gte: lat - latDegrees, $lte: lat + latDegrees };
        filters['address.lon'] = { $gte: lon - lonDegrees, $lte: lon + lonDegrees };
    }

    res.json(await Venues.find(filters));
});

const pickVenueFields = ({ name, img, hours, address, phoneNumber, siteLink }) =>
    Object.fromEntries(
        Object.entries({ name, img, hours, address, phoneNumber, siteLink }).filter(([, value]) => value !== undefined)
    );

const addVenue = asyncHandler(async (req, res) => {
    const venue = await Venues.create({ ...pickVenueFields(req.body), menu: req.file.buffer });
    res.status(201).json(venue);
});

const editVenue = asyncHandler(async (req, res) => {
    const venue = await Venues.findByIdAndUpdate(
        req.params.id,
        { $set: pickVenueFields(req.body) },
        { new: true, runValidators: true }
    );
    if (!venue) return res.status(404).json({ error: 'Venue not found' });
    res.json(venue);
});

const deleteVenue = asyncHandler(async (req, res) => {
    await Venues.findByIdAndDelete(req.params.id);
    res.status(204).end();
});

module.exports = { getVenues, getVenueById, filterVenues, addVenue, editVenue, deleteVenue };
