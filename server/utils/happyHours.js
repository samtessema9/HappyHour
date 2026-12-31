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

const describe = (state, minutes, at) => ({ state, minutes, at: (at.minutes + minutes) % DAY });

// What a venue has on at the given moment: on now, starting later that day, or nothing.
// "minutes" is how long until it ends or starts, and "at" is that time on the venue's clock.
const getStatus = (happyHours, at) => {
    const left = happyHours.map((happyHour) => minutesLeft(happyHour, at)).filter((value) => value !== null);
    if (left.length) return describe('now', Math.max(...left), at);

    const until = happyHours.map((happyHour) => minutesUntilStart(happyHour, at)).filter((value) => value !== null);
    if (until.length) return describe('later', Math.min(...until), at);

    return { state: 'none' };
};

const withStatus = (venue) => ({ ...venue, status: getStatus(venue.happyHours, localTime(venue.timeZone)) });

module.exports = { localTime, runsOn, getStatus, withStatus };
