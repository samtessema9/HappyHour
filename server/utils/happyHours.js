const DAY = 24 * 60;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// The weekday and minutes after midnight on a venue's own clock.
const localTime = (timeZone, date = new Date()) => {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hourCycle: 'h23',
    }).formatToParts(date);
    const get = (type) => parts.find((part) => part.type === type).value;

    return { day: WEEKDAYS.indexOf(get('weekday')), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
};

const runsOn = (happyHour, day) => happyHour.days.length === 0 || happyHour.days.includes(day);

// How long until this happy hour ends, or null if it is not on.
const minutesLeft = (happyHour, { day, minutes }) => {
    const { start, end } = happyHour;
    if (runsOn(happyHour, day) && start <= minutes && minutes < end) return end - minutes;

    // It may have started yesterday and run past midnight.
    const sinceYesterday = minutes + DAY;
    if (runsOn(happyHour, (day + 6) % 7) && start <= sinceYesterday && sinceYesterday < end) return end - sinceYesterday;
    return null;
};

const minutesUntilStart = (happyHour, { day, minutes }) =>
    runsOn(happyHour, day) && happyHour.start > minutes ? happyHour.start - minutes : null;

// Happy hours that start this early belong to the night before: Friday 12 AM to 2 AM is part of Thursday night.
const NEW_DAY = 5 * 60;

const toNightOut = ({ days, start, end }) =>
    start < NEW_DAY ? { days: days.map((day) => (day + 6) % 7), start: start + DAY, end: end + DAY } : { days, start, end };

// Whether one happy hour runs on the day, has started by "startsBy", and is on just before "until" and lasts that long.
// So 10 PM to midnight does not match "until 7 PM", although it ends later. Anything left out matches.
const isMatch = (happyHour, { day, startsBy, until }) => {
    const { days, start, end } = toNightOut(happyHour);
    return (
        (day === undefined || runsOn({ days }, day)) &&
        (startsBy === undefined || start <= startsBy) &&
        (until === undefined || (start < until && until <= end))
    );
};

const isKnown = ({ minutes }) => minutes !== null;

// What is on at the given moment: something now, something starting later that day, or nothing.
// "minutes" is how long until it ends or starts, "at" is that time on the venue's clock,
// and "deals" are the ones that apply then.
const getStatus = (happyHours, at) => {
    const measure = (toMinutes) =>
        happyHours.map((happyHour) => ({ minutes: toMinutes(happyHour, at), deals: happyHour.deals })).filter(isKnown);
    const describe = (state, { minutes, deals }) => ({ state, minutes, at: (at.minutes + minutes) % DAY, deals });

    const [lastToEnd] = measure(minutesLeft).sort((a, b) => b.minutes - a.minutes);
    if (lastToEnd) return describe('now', lastToEnd);

    const [firstToStart] = measure(minutesUntilStart).sort((a, b) => a.minutes - b.minutes);
    if (firstToStart) return describe('later', firstToStart);

    return { state: 'none' };
};

// With a deal type, only the happy hours that offer it count.
const withDeal = (happyHours, dealType) =>
    dealType ? happyHours.filter(({ deals }) => deals.some(({ type }) => type === dealType)) : happyHours;

const withStatus = (venue, dealType) => ({
    ...venue,
    status: getStatus(withDeal(venue.happyHours, dealType), localTime(venue.timeZone)),
});

module.exports = { localTime, getStatus, isMatch, withDeal, withStatus };
