const Reports = require('../models/Reports');
const Venues = require('../models/Venues');
const geocode = require('../utils/geocode');
const { pickDetails } = require('./venuesController');

const findVenue = async (id) => {
    const venue = await Venues.findById(id).select('+source');
    if (!venue) throw Object.assign(new Error('Venue not found'), { status: 404 });
    return venue;
};

const getQueue = async (req, res) => {
    const [venues, reports] = await Promise.all([
        Venues.find({ isPending: true }).select('+source').sort('createdAt'),
        Reports.find().sort('createdAt').populate('venue', 'name'),
    ]);
    res.json({ venues, reports });
};

const getVenue = async (req, res) => res.json(await findVenue(req.params.id));

// An admin saving a venue has checked it, so this also approves and verifies it.
const saveVenue = async (req, res) => {
    const venue = await findVenue(req.params.id);
    const { address } = req.body;

    if (address !== undefined && address !== venue.address) venue.set(await geocode(address));
    venue.set({ ...pickDetails(req.body), isPending: false, verifiedAt: new Date() });
    res.json(await venue.save());
};

const deleteVenue = async (req, res) => {
    const venue = await findVenue(req.params.id);
    await Reports.deleteMany({ venue: venue._id });
    await venue.deleteOne();
    res.status(204).end();
};

const deleteReport = async (req, res) => {
    await Reports.findByIdAndDelete(req.params.id);
    res.status(204).end();
};

module.exports = { getQueue, getVenue, saveVenue, deleteVenue, deleteReport };
