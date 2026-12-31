// Step 2 of the import. Combines import/places.json with the happy hours read from its snippets
// (import/readings.json), and rejects anything the website doesn't back up. Never touches the database.
//   npm run check-readings
//
// A reading looks like this. "check" marks one that needs a closer look, "skip" one that can't be used.
//   "node/123": { "hours": ["Mon-Fri 15:00-18:00"], "deals": ["beer: $1 off pints"], "quotes": ["M-F 3-6pm"] }
const fs = require('fs');
const path = require('path');
const Venues = require('../models/Venues');

const DIR = path.join(__dirname, '../import');
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const read = (name) => JSON.parse(fs.readFileSync(path.join(DIR, name), 'utf8'));
const plain = (text) => text.replace(/\s+/g, ' ').trim().toLowerCase();

const toDays = (text) => {
    if (text === 'Daily') return [0, 1, 2, 3, 4, 5, 6];
    if (text === 'Unknown') return [];
    return text.split(',').flatMap((part) => {
        const [first, last = first] = part.split('-').map((day) => DAYS.indexOf(day));
        if (first < 0 || last < 0) throw new Error(`can't read the days "${text}"`);
        return Array.from({ length: ((last - first + 7) % 7) + 1 }, (_, i) => (first + i) % 7);
    });
};

const toMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

const toHappyHour = (text, deals) => {
    const [days, times] = text.split(' ');
    const [start, end] = times.split('-').map(toMinutes);
    return { days: toDays(days), start, end: end <= start ? end + 24 * 60 : end, deals };
};

const toDeal = (text) => {
    const [type, ...rest] = text.split(': ');
    return { type, text: rest.join(': ') };
};

// Each time must appear in a quote, unless the quote gives it in words.
const checkTimes = (hours, quote) => {
    if (/close|open|all[ -](day|night)|noon|midnight/.test(quote)) return;
    for (const time of hours.flatMap((text) => text.split(' ')[1].split('-'))) {
        const [hour, minutes] = time.split(':').map(Number);
        const shown = `(^|[^\\d:])0?(${hour}|${hour % 12 || 12})${minutes ? `[:.]${minutes}` : '(:00)?'}(?![\\d:])`;
        if (!new RegExp(shown).test(quote)) throw new Error(`${time} is not in the quotes`);
    }
};

// Menus write prices as "$5", "Fries — 5", "16|12" (regular, then happy hour), "5 dollars", or a 5 that ends the line.
const isPriced = (text, price) => {
    const value = String(Number(price));
    const number = `${value.replace('.', '\\.')}${value.includes('.') ? '0*' : '(\\.0+)?'}(?!\\d|\\.\\d)`;
    return new RegExp(`[$|—]\\s*${number}|\\b${number} dollars|[a-z] ${number}$`, 'im').test(text);
};

const toVenue = async (place, { hours, deals = [], quotes, check }) => {
    const pages = place.snippets.map(({ url, text }) => ({ url, text: plain(text) }));
    const sources = quotes.map((quote) => {
        const page = pages.find(({ text }) => text.includes(plain(quote)));
        if (!page) throw new Error(`"${quote}" is not on the website`);
        return page.url;
    });
    checkTimes(hours, plain(quotes.join(' ')));
    for (const [, price] of deals.join(' ').matchAll(/\$(\d+(\.\d+)?)/g)) {
        if (!place.snippets.some(({ text }) => isPriced(text, price))) throw new Error(`$${price} is not a price on the website`);
    }
    if (!place.address) throw new Error('has no street address');

    const venue = new Venues({
        name: place.name,
        address: place.address,
        city: place.city,
        location: { coordinates: place.coordinates },
        phone: place.phone,
        website: place.website,
        menuUrl: place.menuUrl,
        isPending: true,
        happyHours: hours.map((text) => toHappyHour(text, deals.map(toDeal))),
    });
    await venue.validate();
    const { _id, ...details } = venue.toObject();
    return { ...details, source: { id: place.source, url: sources[0], quotes, note: check } };
};

const run = async () => {
    const places = new Map(read('places.json').map((place) => [place.source, place]));
    const venues = [];
    const skipped = [];
    const rejected = [];
    for (const [source, reading] of Object.entries(read('readings.json'))) {
        const place = places.get(source);
        const name = place?.name || source;
        if (reading.skip) {
            skipped.push(`${name}: ${reading.skip}`);
            continue;
        }
        try {
            if (!place) throw new Error('is not in places.json');
            venues.push(await toVenue(place, reading));
        } catch (err) {
            rejected.push(`${name}: ${err.message}`);
        }
    }
    // Clear ones first, so the review queue starts with the quick decisions.
    venues.sort((a, b) => Boolean(a.source.note) - Boolean(b.source.note));
    fs.writeFileSync(path.join(DIR, 'venues.json'), JSON.stringify(venues, null, 2));
    console.log(`${venues.length} ready (${venues.filter((venue) => venue.source.note).length} need a closer look). Saved to import/venues.json`);
    if (skipped.length) console.log(`\n${skipped.length} skipped\n  ${skipped.join('\n  ')}`);
    if (rejected.length) console.log(`\n${rejected.length} REJECTED\n  ${rejected.join('\n  ')}`);
};

run().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
});
