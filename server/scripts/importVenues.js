// Step 3 of the import. Adds the venues in import/venues.json to the review queue.
// Shows what it would do. Add --apply to write. Venues already in the database are left alone.
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectToDB = require('../config/db');
const Venues = require('../models/Venues');

const SAME_PLACE = 200; // Meters.

// Padded with spaces, so that only whole words match: "Cotto" is not "The Cottontail".
const simplify = (name) => {
    const words = name.toLowerCase().normalize('NFD').replace(/[^a-z0-9\s]/g, '').trim().split(/\s+/);
    return ` ${words.join(' ')} `;
};

const metersBetween = ([lonA, latA], [lonB, latB]) => {
    const metersPerDegree = 111_320;
    const x = (lonA - lonB) * Math.cos((latA * Math.PI) / 180);
    return Math.hypot(x, latA - latB) * metersPerDegree;
};

const isSamePlace = (a, b) => {
    if (a.source?.id && a.source.id === b.source?.id) return true;
    const [nameA, nameB] = [simplify(a.name), simplify(b.name)];
    return (
        (nameA.includes(nameB) || nameB.includes(nameA)) &&
        metersBetween(a.location.coordinates, b.location.coordinates) < SAME_PLACE
    );
};

const run = async () => {
    const found = JSON.parse(fs.readFileSync(path.join(__dirname, '../import/venues.json'), 'utf8'));
    await connectToDB();
    const known = await Venues.find().select('+source').lean();

    const added = [];
    for (const details of found) {
        const match = [...known, ...added].find((venue) => isSamePlace(venue, details));
        if (match) {
            console.log(`  Skipping ${details.name}: already there as ${match.name}`);
            continue;
        }
        const venue = new Venues({ ...details, isPending: true });
        await venue.validate();
        added.push(venue);
    }

    console.log(`${added.length} venues to add to the review queue`);
    if (!process.argv.includes('--apply')) return console.log('Nothing written. Add --apply to import.');
    await Venues.insertMany(added);
    console.log('Done');
};

run()
    .catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
