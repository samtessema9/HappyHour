// One-time conversion of venues saved before happy hours had days, minutes and map points.
//
//   npm run migrate-venues              shows what would change
//   npm run migrate-venues -- --apply   writes a backup file, then converts
//
// Safe to run twice: venues already converted are skipped.
const fs = require('fs');
const mongoose = require('mongoose');
const connectToDB = require('../config/db');
const Venues = require('../models/Venues');

// Saved without coordinates or with its menu as an image in the database.
const EL_CAMINO = { coordinates: [-122.3509101, 47.6505296], menuUrl: '/menus/el-camino.jpg' };

// "4:00", "6:00pm" and "4:00 pm" all mean the afternoon unless they say "am".
const toMinutes = (text) => {
    const match = /^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(text.trim());
    if (!match) throw new Error(`Cannot read the time "${text}"`);
    const [, hour, minute, suffix = 'pm'] = match;
    return ((Number(hour) % 12) + (suffix.toLowerCase() === 'pm' ? 12 : 0)) * 60 + Number(minute);
};

const toCity = (address) => {
    const match = /,\s*([^,]+),\s*[A-Z]{2}\s+\d{5}/.exec(address);
    if (!match) throw new Error(`Cannot find the city in "${address}"`);
    return match[1];
};

const convert = (old) => {
    const extra = old.name === 'El Camino' ? EL_CAMINO : {};
    // El Camino's address was saved as plain text.
    const { address, lon, lat } = typeof old.address === 'string' ? { address: old.address } : old.address;
    if (old.menu && !extra.menuUrl) throw new Error('Has a menu image that needs saving as a file first');

    return new Venues({
        _id: old._id,
        name: old.name,
        img: old.img,
        address,
        city: toCity(address),
        location: { coordinates: lon == null ? extra.coordinates : [lon, lat] },
        phone: old.phoneNumber,
        website: old.siteLink,
        menuUrl: extra.menuUrl,
        // The old data never said which days, so they stay unknown.
        happyHours: [{ days: [], start: toMinutes(old.hours.start), end: toMinutes(old.hours.end), deals: [] }],
    });
};

const run = async () => {
    await connectToDB();
    const oldVenues = await Venues.collection.find({ hours: { $exists: true } }).toArray();
    console.log(`${oldVenues.length} venues to convert`);

    // Convert everything first, so a bad record stops the script before anything is written.
    const venues = [];
    for (const old of oldVenues) {
        try {
            const venue = convert(old);
            await venue.validate();
            venues.push(venue);
            const [{ start, end }] = venue.happyHours;
            console.log(`  ${venue.name}: ${venue.city}, ${start / 60}h to ${end / 60}h`);
        } catch (err) {
            throw new Error(`${old.name} (${old._id}): ${err.message}`);
        }
    }

    if (!process.argv.includes('--apply')) return console.log('Nothing written. Add --apply to convert.');
    if (!venues.length) return;

    const backup = `venues-backup-${Date.now()}.json`;
    fs.writeFileSync(backup, mongoose.mongo.BSON.EJSON.stringify(oldVenues));
    console.log(`Backup saved to ${backup}`);

    for (const venue of venues) {
        await Venues.replaceOne({ _id: venue._id }, venue.toObject());
    }
    console.log('Done');
};

run()
    .catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
