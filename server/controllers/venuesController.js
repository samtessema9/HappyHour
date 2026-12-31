const Reports = require('../models/Reports');
const Venues = require('../models/Venues');
const geocode = require('../utils/geocode');
const { isMatch, withDeal, withStatus } = require('../utils/happyHours');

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
//   day, startsBy, until
//           instead of "when": 0 (Sunday) to 6, and times in minutes after midnight (1 AM that night is 1500).
//           One happy hour must fit them all. The ones that do are marked "isMatch".
//   near    "lat,lon"; adds a distance in miles and sorts by it
//   within  miles, with "near"
const getVenues = async (req, res) => {
    const { when, deal } = req.query;
    const day = parseNumber(req.query.day, 'day', 0, 6);
    const startsBy = parseNumber(req.query.startsBy, 'start time', 0, 1740);
    const until = parseNumber(req.query.until, 'end time', 0, 1740);
    const near = parsePoint(req.query.near);
    const within = parseNumber(req.query.within, 'distance', 0.1, 500);

    const isPicky = [day, startsBy, until].some((value) => value !== undefined);
    const markMatches = (venue) => {
        const matches = withDeal(venue.happyHours, deal).filter((each) => isMatch(each, { day, startsBy, until }));
        const happyHours = venue.happyHours.map((each) => ({ ...each, isMatch: matches.includes(each) }));
        // What is on right now would only confuse a search for another time.
        return { ...venue, happyHours, status: { state: 'none' } };
    };
    const matchesWhen = ({ status }) =>
        (when !== 'now' || status.state === 'now') && (when !== 'today' || status.state !== 'none');

    let venues = (await findVenues(buildFilter(req.query), near, within))
        .map((venue) => withStatus(venue, deal))
        .filter(matchesWhen);
    if (isPicky) venues = venues.map(markMatches).filter((venue) => venue.happyHours.some((each) => each.isMatch));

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
