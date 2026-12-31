const mongoose = require('mongoose');
const tzlookup = require('tz-lookup');

const DEAL_TYPES = ['beer', 'wine', 'cocktails', 'food'];
const DAY = 24 * 60;

// Lists sent to the API can contain null, which Mongoose allows by default.
const hasNoGaps = (list) => list.every(Boolean);
const hasItems = (list) => list.length > 0 && hasNoGaps(list);

const dealSchema = new mongoose.Schema(
    {
        type: { type: String, enum: DEAL_TYPES, required: true },
        text: { type: String, required: true, trim: true, maxlength: 80 },
    },
    { _id: false }
);

// Times are minutes after midnight, in the venue's own time zone.
// One that runs past midnight ends after 1440: 10 PM to 2 AM is 1320 to 1560.
const happyHourSchema = new mongoose.Schema(
    {
        // 0 is Sunday. Empty means the days are not known yet.
        days: {
            type: [{ type: Number, min: 0, max: 6 }],
            required: true,
            validate: [(days) => days.every(Number.isInteger), 'Invalid days'],
        },
        start: { type: Number, required: true, min: 0, max: DAY - 1 },
        end: {
            type: Number,
            required: true,
            validate: {
                validator(end) {
                    return end > this.start && end - this.start <= DAY;
                },
                message: 'A happy hour must end after it starts',
            },
        },
        deals: { type: [dealSchema], required: true, validate: [hasNoGaps, 'Invalid deals'] },
    },
    { _id: false }
);

const isPoint = ([lon, lat, ...rest]) => Math.abs(lon) <= 180 && Math.abs(lat) <= 90 && rest.length === 0;

const link = {
    type: String,
    trim: true,
    match: [/^(https?:\/\/|\/(?!\/))/i, 'Links must start with http:// or https://'],
};

const venueSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        img: link,
        address: { type: String, required: true, trim: true, maxlength: 200 },
        city: { type: String, required: true, trim: true, maxlength: 80 },
        location: {
            type: { type: String, enum: ['Point'], default: 'Point' },
            // Longitude first, as MongoDB expects.
            coordinates: { type: [Number], validate: [isPoint, 'Invalid location'] },
        },
        timeZone: String,
        phone: { type: String, trim: true, maxlength: 30 },
        website: link,
        menuUrl: link,
        // True until an admin approves a visitor's submission.
        isPending: { type: Boolean, default: false },
        // Where an imported venue came from, for the admin checking it. Queries leave it out unless asked.
        source: {
            type: new mongoose.Schema(
                {
                    id: { type: String, required: true },
                    url: link,
                    quotes: [String],
                    note: String,
                },
                { _id: false }
            ),
            select: false,
        },
        // When an admin last checked the details.
        verifiedAt: Date,
        happyHours: { type: [happyHourSchema], required: true, validate: [hasItems, 'Add at least one happy hour'] },
    },
    { timestamps: true }
);

venueSchema.index({ location: '2dsphere' });
venueSchema.index({ 'source.id': 1 }, { unique: true, sparse: true });

venueSchema.pre('validate', function () {
    const { coordinates } = this.location;
    if (isPoint(coordinates)) this.timeZone = tzlookup(coordinates[1], coordinates[0]);
});

module.exports = mongoose.model('Venue', venueSchema);
module.exports.DEAL_TYPES = DEAL_TYPES;
