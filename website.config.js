/**
 * Settings for the shared `website-deploy` tool: page build, validate, sitemap, previews, IndexNow,
 * Google Indexing API, Search Console (see website-deploy/README.md).
 *
 * Site URL, languages, home pages, IndexNow key and the extra URLs come from build/constants.js
 * (`build.site`). Templates, partials, locale JSON and guides live in build/.
 */
const fs = require('fs');
const path = require('path');

const site = require('./build/constants');

const {
    SITE_URL,
    URLS,
    DEFAULT_LANGUAGE,
    EXPECTED_JSON_LD_TYPES,
    DEVELOPER_NAME,
    SITE_ABOUT_URL,
    GUIDE_HUBS,
    GUIDE_URLS,
    GUIDES_HUB_URL,
    getGuideAlternates,
    getGuideHubAlternates,
    guideUrlForSlug
} = site;

/** Page generator: options for the standard generator of website-deploy. */
const build = {
    site,
    siteName: 'Extract Audio from Video⁺',
    // The home page keeps its own template and data names (build/hooks.js); guides, hubs and About are standard.
    templates: { home: 'landing-template.html' },
    styleCss: 'css/landing.css',
    ogLogo: `${SITE_URL}images/logo.webp`,
    // Home page JSON-LD is written in the template from the locale JSON, not built by the standard steps.
    skipHomeSteps: ['lastUpdated', 'webpage', 'organization', 'softwareApplication', 'website', 'howto', 'faq', 'breadcrumb'],
    // Every locale JSON is complete: a missing key means "not on this page", not "use English".
    localeFallback: false,
    // Who writes the guides: Article.author in JSON-LD.
    author: { name: DEVELOPER_NAME, url: SITE_ABOUT_URL },
    readingTime: { minMinutes: 2 },
    // The footer of guide pages lists every guide of the language.
    footerGuideCount: 100,
    // /no/ and /zh/ keep the language tags the site has always used; /pt/ is Brazilian Portuguese, Bengali targets India.
    htmlLangByCode: { no: 'no', zh: 'zh-Hans' },
    ogLocaleByLanguage: { pt: 'pt_BR', bn: 'bn_IN' },
    // llms.txt and site.webmanifest are edited by hand.
    llms: false,
    webManifest: false,
    // English-only About page → /about/ (build/about-template.html, texts in the template and `about` of en.json)
    extraPages: [{
        name: 'about',
        template: 'about-template.html',
        languages: [DEFAULT_LANGUAGE],
        output: () => 'about/index.html',
        url: () => SITE_ABOUT_URL
    }],
    hooks: require('./build/hooks')
};

/** Page dates kept by the generator: `{ 'home:en': '2026-11-21', 'guide:ru:<slug>': …, 'page:about:en': … }`. */
function keptDates() {
    const file = path.join(__dirname, 'build', 'content-dates.json');
    if (!fs.existsSync(file)) {
        throw new Error(`Missing ${file} — run \`website-deploy build\` before \`website-deploy sitemap\``);
    }
    const pages = JSON.parse(fs.readFileSync(file, 'utf8')).pages || {};
    return (key) => {
        if (!pages[key]) throw new Error(`build/content-dates.json has no date for "${key}" — run \`website-deploy build\``);
        return pages[key].date;
    };
}

/**
 * sitemap.xml entries: home pages, guide hubs and guides of the indexed languages (GUIDE_HUBS / GUIDE_URLS),
 * the About page. lastmod = the date the page itself states (build/content-dates.json).
 */
function sitemap() {
    const dateOf = keptDates();
    const pick = (list) => list.map(({ hreflang, url }) => ({ hreflang, url }));
    const entries = [];

    const homeAlternates = pick(URLS);
    for (const { url, lang } of URLS) {
        entries.push({
            loc: url,
            lastmod: dateOf(`home:${lang}`),
            priority: url === SITE_URL ? '1.0' : '0.9',
            alternates: homeAlternates,
            xDefault: SITE_URL
        });
    }

    for (const { lang, url } of GUIDE_HUBS) {
        // A hub states the date of its newest guide.
        const guideDates = GUIDE_URLS.filter((guide) => guide.lang === lang).map(({ slug }) => dateOf(`guide:${lang}:${slug}`));
        entries.push({
            loc: url,
            lastmod: guideDates.sort().pop(),
            priority: '0.8',
            alternates: pick(getGuideHubAlternates()),
            xDefault: GUIDES_HUB_URL
        });
    }
    for (const { slug, lang, url } of GUIDE_URLS) {
        const alternates = getGuideAlternates(slug, lang);
        entries.push({
            loc: url,
            lastmod: dateOf(`guide:${lang}:${slug}`),
            priority: '0.7',
            alternates: pick(alternates),
            xDefault: alternates.some((alt) => alt.lang === DEFAULT_LANGUAGE) ? guideUrlForSlug(slug) : url
        });
    }

    entries.push({ loc: SITE_ABOUT_URL, lastmod: dateOf(`page:about:${DEFAULT_LANGUAGE}`), priority: '0.5' });
    return entries;
}

/** Pages checked by validators 1–3 (JSON-LD, Open Graph, SEO meta): the home page of every language. */
function pages() {
    return URLS.map(({ lang }) => ({
        id: lang,
        lang,
        kind: 'home',
        file: path.join(__dirname, lang === DEFAULT_LANGUAGE ? '' : lang, 'index.html'),
        expectedJsonLdTypes: EXPECTED_JSON_LD_TYPES
    }));
}

/** Grouping in gsc/indexing-summary.txt: "/" → "en home", "/ru/guides/x/" → "ru guides", "/guides/" → "en guides hub". */
function section(url) {
    const parts = new URL(url).pathname.split('/').filter(Boolean);
    const lang = parts[0] && parts[0].length <= 3 && parts[0] !== 'guides' ? parts.shift() : 'en';
    if (!parts.length) return `${lang} home`;
    if (parts[0] === 'guides') return parts.length === 1 ? `${lang} guides hub` : `${lang} guides`;
    return `${lang} other`;
}

module.exports = { build, pages, sitemap, section };
