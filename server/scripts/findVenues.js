// Step 1 of the import. Lists places from OpenStreetMap, reads their own websites and keeps
// only the text around each happy hour mention. Uses no AI and never touches the database.
//   npm run find-venues -- [how many websites to read]
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const robotsParser = require('robots-parser');

const AREA = '47.49,-122.44,47.74,-122.23'; // Seattle: south, west, north, east
const OUT = path.join(__dirname, '../import');
const USER_AGENT = 'venue-research/1.0';
const SITES_AT_ONCE = 25;
const PAGES_PER_SITE = 8;
const DELAY = 400; // Between pages of one site, in milliseconds.
const MAX_BYTES = 8_000_000;
const MAX_PAGE_TEXT = 1500; // Keeps what is left to read by hand short.
const MAX_TEXT = 4500; // Per place.

const HAPPY = /happy[\s\-_]*hour/i;
const TIME = /\b\d{1,2}(:\d\d)?\s*([ap]\.?m\b|[-–—]|to\b|until\b|till?\b)|\b(open|close|noon|midnight)\b/i;
const USEFUL_LINK = /happy|special|menu|drink|cocktail|\bbar\b|food|hours|location/i;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const findPlaces = async () => {
    const query = `[out:json][timeout:60];nwr["amenity"~"^(bar|pub|biergarten|restaurant)$"]["name"](${AREA});out center tags;`;
    const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'User-Agent': USER_AGENT },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(90_000),
    });
    if (!response.ok) throw new Error(`OpenStreetMap answered ${response.status}`);
    const { elements } = await response.json();
    return elements.map(({ type, id, lat, lon, center, tags }) => {
        const street = tags['addr:housenumber'] && tags['addr:street'] && `${tags['addr:housenumber']} ${tags['addr:street']}`;
        const city = tags['addr:city'] || 'Seattle';
        return {
            source: `${type}/${id}`,
            name: tags.name,
            kind: tags.amenity,
            address: street && `${street}, ${city}, WA${tags['addr:postcode'] ? ` ${tags['addr:postcode']}` : ''}`,
            city,
            coordinates: [lon ?? center.lon, lat ?? center.lat],
            phone: tags.phone || tags['contact:phone'],
            website: tags.website || tags['contact:website'],
            openingHours: tags.opening_hours, // Says when "until close" is.
        };
    });
};

const fetchPage = async (url) => {
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(12_000) });
    if (!response.ok) throw new Error(`answered ${response.status}`);
    if (Number(response.headers.get('content-length')) > MAX_BYTES) throw new Error('too large');
    const type = response.headers.get('content-type') || '';
    if (type.includes('pdf')) {
        const { extractText, getDocumentProxy } = await import('unpdf');
        const pdf = await getDocumentProxy(new Uint8Array(await response.arrayBuffer()), { verbosity: 0 });
        const { text } = await extractText(pdf);
        return { url: response.url, lines: toLines(text.join('\n')), links: [] };
    }
    if (!type.includes('html')) throw new Error(`is ${type || 'an unknown type'}`);
    return { url: response.url, ...readHtml(await response.text(), response.url) };
};

const toLines = (text) => text.split('\n').map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);

const readHtml = (html, base) => {
    const $ = cheerio.load(html);
    const links = $('a[href]').get().flatMap((a) => {
        const url = URL.parse($(a).attr('href'), base);
        if (!url || !/^https?:$/.test(url.protocol)) return [];
        url.hash = '';
        return [{ url: url.href, label: $(a).text().trim() }];
    });
    const facts = $('script[type="application/ld+json"]').get().map((script) => $(script).text()).join('\n');
    const phone = $('a[href^="tel:"]').first().attr('href')?.slice(4);
    $('script, style, noscript, svg, template').remove();
    $('br').replaceWith('\n');
    $('p, div, li, tr, td, h1, h2, h3, h4, h5, h6, section, article, header, footer, nav, a, button').append('\n');
    return { lines: toLines($('body').text()), links, facts, phone };
};

const bareHost = (url) => new URL(url).hostname.replace(/^www\./, '');
const score = ({ url, label }) => {
    const text = `${label} ${url}`;
    if (HAPPY.test(text)) return 3;
    if (/special|menu/i.test(text)) return 2;
    return USEFUL_LINK.test(text) ? 1 : 0;
};

const readSite = async (website) => {
    const start = /^https?:/i.test(website) ? website : `https://${website}`;
    const robotsUrl = new URL('/robots.txt', start).href;
    const robotsText = await fetch(robotsUrl, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(8_000) })
        .then((response) => (response.ok ? response.text() : ''))
        .catch(() => '');
    const robots = robotsParser(robotsUrl, robotsText);
    const allowed = (url) => robots.isAllowed(url, USER_AGENT) !== false;
    if (!allowed(start)) return { status: 'not allowed by robots.txt' };

    let home;
    try {
        home = await fetchPage(start);
    } catch (err) {
        return { status: `unreachable: ${err.message}` };
    }
    const pages = [home];
    const seen = new Set([start, home.url]);
    let queue = home.links;
    while (pages.length < PAGES_PER_SITE) {
        const next = queue
            .filter((link) => !seen.has(link.url) && score(link) && allowed(link.url))
            // Menus are often PDFs on another host. Other pages must be on the venue's own site.
            .filter((link) => bareHost(link.url) === bareHost(home.url) || /\.pdf($|\?)/i.test(link.url))
            .sort((a, b) => score(b) - score(a))[0];
        if (!next) break;
        seen.add(next.url);
        await sleep(DELAY);
        try {
            const page = await fetchPage(next.url);
            pages.push(page);
            queue = queue.concat(page.links);
        } catch {
            // A missing page or an image is no reason to give up on the site.
        }
        if (seen.size > PAGES_PER_SITE * 2) break;
    }
    return { status: 'read', pages };
};

// Keeps the lines around each mention, and skips other lines already kept, such as a repeated site menu.
const findSnippets = (pages) => {
    const kept = new Set();
    const snippets = [];
    for (const { url, lines } of pages) {
        const wanted = new Set();
        lines.forEach((line, i) => {
            if (!HAPPY.test(line)) return;
            for (let j = Math.max(0, i - 3); j <= Math.min(lines.length - 1, i + 22); j++) wanted.add(j);
        });
        const text = [...wanted].sort((a, b) => a - b).map((i) => lines[i].slice(0, 600))
            .filter((line) => HAPPY.test(line) || (!kept.has(line) && kept.add(line))).join('\n');
        if (TIME.test(text)) snippets.push({ url, text });
    }
    // Pages about happy hour first, then share the space between pages.
    snippets.sort((a, b) => HAPPY.test(b.url) - HAPPY.test(a.url));
    let left = MAX_TEXT;
    return snippets.flatMap(({ url, text }) => {
        const part = text.slice(0, Math.min(left, MAX_PAGE_TEXT));
        left -= part.length;
        return part ? [{ url, text: part }] : [];
    });
};

const findMenu = (pages) => {
    const links = pages.flatMap((page) => page.links);
    const isMenu = ({ url, label }) => /^(our |food |full |view |the |see )*menus?$/i.test(label) || /\/menus?\/?$/i.test(new URL(url).pathname);
    return (links.find((link) => HAPPY.test(`${link.label} ${link.url}`)) || links.find(isMenu))?.url;
};

const readPlace = async (place) => {
    const { status, pages = [] } = await readSite(place.website).catch((err) => ({ status: `failed: ${err.message}` }));
    const mentioned = pages.some(({ lines }) => lines.some((line) => HAPPY.test(line)));
    return {
        ...place,
        status,
        website: pages[0]?.url || place.website,
        phone: place.phone || pages.map((page) => page.phone).find(Boolean),
        menuUrl: findMenu(pages),
        pagesRead: pages.length,
        textLength: pages.reduce((sum, { lines }) => sum + lines.join(' ').length, 0),
        mentioned,
        linked: pages.some((page) => page.links.some((link) => HAPPY.test(`${link.label} ${link.url}`))),
        snippets: findSnippets(pages),
    };
};

// A steady order that looks random, so a short run is a fair sample and a longer one extends it.
const shuffleKey = ({ source }) => require('crypto').createHash('md5').update(source).digest('hex');

const run = async () => {
    const limit = Number(process.argv[2]) || Infinity;
    const places = await findPlaces();
    const withSites = places.filter((place) => place.website).sort((a, b) => (shuffleKey(a) < shuffleKey(b) ? -1 : 1)).slice(0, limit);
    console.log(`${places.length} places, reading ${withSites.length} websites`);

    fs.mkdirSync(OUT, { recursive: true });
    const results = [];
    const save = () => fs.writeFileSync(path.join(OUT, 'places.json'), JSON.stringify(results, null, 2));
    const queue = [...withSites];
    const worker = async () => {
        for (let place = queue.shift(); place; place = queue.shift()) {
            results.push(await readPlace(place));
            if (results.length % 100 === 0) {
                save();
                console.log(`  ${results.length} read`);
            }
        }
    };
    await Promise.all(Array.from({ length: SITES_AT_ONCE }, worker));

    save();
    console.log(`${results.filter((place) => place.snippets.length).length} mention happy hour times. Saved to import/places.json`);
};

run().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
});
