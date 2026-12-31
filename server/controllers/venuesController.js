const Reports = require('../models/Reports');
const Venues = require('../models/Venues');
const geocode = require('../utils/geocode');
const { runsOn, getStatus, withDeal, withStatus } = require('../utils/happyHours');

const METERS_PER_MILE = 1609.34;
const STATE_ORDER = { now: 0, later: 1, none: 2 };
const DETAIL_FIELDS = ['name', 'img', 'address', 'phone', 'website', 'menuUrl', 'happyHours'];

// Leaves out submissions awaiting review, and any venue scripts/migrateVenues.js has not converted yet.
const PUBLIC = { isPending: { $ne: true }, happyHours: { $exists: true } };

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

const parseNumber = (value, name, min, max) => {
    if (value === undefined) return undefined;
    const number = Number(value);
    if (value === '' || !(number >= min && number <= max)) throw badRequest(`Invalid ${name}`);
    return number;
};

const parsePoint = (value) => {
    if (value === undefined) return undefined;
    const [lat, lon] = String(value).split(',');
    return [parseNumber(lon ?? '', 'location', -180, 180), parseNumber(lat, 'location', -90, 90)];
};

const containsText = (text) => new RegExp(text.replaceAll('\0', '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

const buildFilter = ({ q, city, deal }) => {
    const filter = { ...PUBLIC };
    if (city) filter.city = String(city);
    if (deal) filter['happyHours.deals.type'] = String(deal);
    if (q) {
        const text = containsText(String(q));
        filter.$or = ['name', 'address', 'happyHours.deals.text'].map((field) => ({ [field]: text }));
    }
    return filter;
};

const findVenues = (filter, near, within) => {
    if (!near) return Venues.find(filter).lean();
    return Venues.aggregate([
        {
            $geoNear: {
                near: { type: 'Point', coordinates: near },
                key: 'location',
                distanceField: 'distance',
                distanceMultiplier: 1 / METERS_PER_MILE,
                query: filter,
                ...(within && { maxDistance: within * METERS_PER_MILE }),
            },
        },
        { $unset: 'source' },
    ]);
};

// GET /venues
//   q       text in the name, address or deals
//   city    exact city name
//   deal    beer, wine, cocktails or food
//   when    now, or today (on now or starting later)
//   day     0 (Sunday) to 6, instead of "when"
//   time    minutes after midnight, on the chosen day or any day
//   near    "lat,lon"; adds a distance in miles and sorts by it
//   within  miles, with "near"
const getVenues = async (req, res) => {
    const { when, deal } = req.query;
    const day = parseNumber(req.query.day, 'day', 0, 6);
    const time = parseNumber(req.query.time, 'time', 0, 1439);
    const near = parsePoint(req.query.near);
    const within = parseNumber(req.query.within, 'distance', 0.1, 500);

    const isOnAt = (venue) => {
        const happyHours = withDeal(venue.happyHours, deal);
        if (time === undefined) return day === undefined || happyHours.some((happyHour) => runsOn(happyHour, day));
        const days = day === undefined ? [0, 1, 2, 3, 4, 5, 6] : [day];
        return days.some((each) => getStatus(happyHours, { day: each, minutes: time }).state === 'now');
    };
    const matchesWhen = ({ status }) =>
        (when !== 'now' || status.state === 'now') && (when !== 'today' || status.state !== 'none');

    const venues = (await findVenues(buildFilter(req.query), near, within))
        .map((venue) => withStatus(venue, deal))
        .filter((venue) => isOnAt(venue) && matchesWhen(venue));

    if (!near) {
        venues.sort(
            (a, b) =>
                STATE_ORDER[a.status.state] - STATE_ORDER[b.status.state] ||
                (a.status.minutes ?? 0) - (b.status.minutes ?? 0) ||
                a.name.localeCompare(b.name)
        );
    }
    res.json(venues);
};

const getCities = async (req, res) => {
    res.json((await Venues.distinct('city', PUBLIC)).sort());
};

const getVenueById = async (req, res) => {
    const venue = await Venues.findOne({ ...PUBLIC, _id: req.params.id }).lean();
    if (!venue) return res.status(404).json({ error: 'Venue not found' });
    res.json(withStatus(venue));
};

const pickDetails = (body) =>
    Object.fromEntries(DETAIL_FIELDS.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));

const addVenue = async (req, res) => {
    const { isAdmin } = req.user;
    const venue = new Venues({
        ...pickDetails(req.body),
        ...(await geocode(req.body.address)),
        isPending: !isAdmin,
        ...(isAdmin && { verifiedAt: new Date() }),
    });
    res.status(201).json(await venue.save());
};

const reportVenue = async (req, res) => {
    const venue = await Venues.exists({ ...PUBLIC, _id: req.params.id });
    if (!venue) return res.status(404).json({ error: 'Venue not found' });

    await Reports.create({ venue: venue._id, message: req.body.message });
    res.status(201).end();
};

module.exports = { PUBLIC, pickDetails, getVenues, getCities, getVenueById, addVenue, reportVenue };
