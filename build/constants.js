const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const SITE_URL = "https://extractaudioapp.com/";
const DEFAULT_LANGUAGE = 'en';

const LANGUAGES = [
    DEFAULT_LANGUAGE,
    'ru',
    'es',
    'fr',
    'de',
    'it',
    'pt',
    'ja',
    'ko',
    'nl',
    'pl',
    'ro',
    'th',
    'tr',
    'uk',
    'vi',
    'cs',
    'zh',
    'da',
    'el',
    'fi',
    'fil',
    'he',
    'hr',
    'hu',
    'id',
    'ms',
    'no',
    'sk',
    'sv',
    'bg',
    'sl',
    'ca',
    'hi',
    'bn',
    'ta',
    'te',
    'ml'
];

const URLS = LANGUAGES.map((lang) => {
    const entry = {
        lang,
        url: lang === DEFAULT_LANGUAGE ? SITE_URL : `${SITE_URL}${lang}/`
    };
    // Simplified Chinese only — do not claim zh-Hant for the same URL.
    if (lang === 'zh') {
        entry.hreflangs = ['zh-Hans'];
    }
    entry.link_label = lang === 'zh' ? '中文' : lang;
    // `code` / `hreflang`: the names the website-deploy tool reads (code = site path, hreflang = the announced language).
    entry.code = lang;
    entry.hreflang = entry.hreflangs ? entry.hreflangs[0] : lang;
    return entry;
});



// Expected JSON-LD types that should be present on each generated page.
// Keep this list in sync with the structured data scripts of `build/landing-template.html`.
const EXPECTED_JSON_LD_TYPES = [
    'SoftwareApplication',
    'Organization',
    'WebSite',
    'HowTo',
    'FAQPage',
    'BreadcrumbList'
];

const INDEX_NOW_KEY = '310407653a608d4d';

/** Single App Store product URL for all locales (same app id). */
const APP_STORE_APP_URL = 'https://apps.apple.com/app/id6744582065';

const SITE_PRIVACY_URL = 'https://extractaudioapp.com/privacy.html';
const SITE_TERMS_URL = 'https://extractaudioapp.com/terms.html';
const SUPPORT_MAILTO_URL = 'mailto:c-basso@ya.ru';

const APP_PUBLISHER = 'c-basso';
const SUPPORT_EMAIL = 'c-basso@ya.ru';
const DEVELOPER_NAME = 'Vladimir Ivakhnenko';
const DEVELOPER_SITE_URL = 'https://c-basso.xyz/';
const APP_STORE_DEVELOPER_URL = 'https://apps.apple.com/us/developer/vladimir-ivakhnenko/id1239180595';
/** English-only "About" page (build/about-template.html). */
const SITE_ABOUT_URL = `${SITE_URL}about/`;

/**
 * One Organization entity for every page (JSON-LD). Pages reference it by `@id`
 * so Google / AI search see the same publisher everywhere.
 */
const ORGANIZATION_ID = `${SITE_URL}#organization`;
const ORGANIZATION_LD = {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: APP_PUBLISHER,
    url: DEVELOPER_SITE_URL,
    logo: `${SITE_URL}store/app-icon-512.webp`,
    email: SUPPORT_EMAIL,
    founder: { '@type': 'Person', name: DEVELOPER_NAME, url: SITE_ABOUT_URL },
    contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: SUPPORT_EMAIL,
        url: SITE_ABOUT_URL,
        availableLanguage: ['English', 'Russian']
    },
    sameAs: [DEVELOPER_SITE_URL, APP_STORE_DEVELOPER_URL]
};

const APP_VERSION = '1.3.3';
const APP_FILE_SIZE = '23.1 MB';
/** Minimum iOS version from the App Store listing (see app.md). */
const APP_MIN_IOS = '18.6';

/** US storefront rating shown on the App Store page (see app.md). */
const APP_RATING_US_VALUE = 4.7;
const APP_RATING_US_COUNT = 40;

/** Keyword guides. Content lives in `build/guides/<slug>.json` (en) and `build/guides/<lang>/<slug>.json`; pages are written to /guides/<slug>/ and /<lang>/guides/<slug>/. */
const GUIDES_PATH = 'guides/';
const GUIDES_LANGUAGES = [DEFAULT_LANGUAGE, 'ru', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'ko', 'nl', 'pl', 'ro', 'th', 'tr', 'uk', 'vi', 'cs', 'zh', 'da', 'el', 'fi', 'fil', 'he', 'hr', 'hu', 'id', 'ms', 'no', 'sk', 'sv', 'bg', 'sl', 'ca', 'hi', 'bn', 'ta', 'te', 'ml'];
/**
 * Guide languages Google is asked to index: sitemap, hreflang, homepage grid/footer links, ADDITIONAL_URLS.
 * Picked 2026-11-21 from GSC: homepage ≥ 1k impressions / 90 days. Google crawls this site ~10 URLs/day
 * (Discovery 2%), so ~480 guide URLs sat in "Discovered – currently not indexed".
 * The other GUIDES_LANGUAGES are still built, but `noindex, follow`, unlinked from their homepage and not in the sitemap.
 */
const GUIDES_INDEXED_LANGUAGES = [DEFAULT_LANGUAGE, 'ru', 'it', 'fr', 'de', 'ja', 'vi', 'nl', 'es', 'pl', 'tr'];
const isGuidesIndexed = (lang) => GUIDES_INDEXED_LANGUAGES.includes(lang);
/** Site-relative guides hub path for a language, e.g. `guides/` or `ru/guides/` (no leading slash). */
const guidesPathFor = (lang) => (lang === DEFAULT_LANGUAGE ? GUIDES_PATH : `${lang}/${GUIDES_PATH}`);

/*
 * Guide API read by the website-deploy standard generator (same names in every site).
 * Every language in GUIDES_LANGUAGES is built; only GUIDES_INDEXED_LANGUAGES are announced:
 * GUIDE_HUBS / GUIDE_URLS (urls.txt) and the hreflang alternates list the indexed languages only;
 * guide and hub pages of GUIDE_NOINDEX_LANGUAGES get `noindex, follow` (`meta.noindex` in the templates).
 */
const GUIDES_DIR = path.join(__dirname, 'guides');
const GUIDE_LANGUAGES = GUIDES_LANGUAGES;
const GUIDE_NOINDEX_LANGUAGES = GUIDES_LANGUAGES.filter((lang) => !isGuidesIndexed(lang));
const guideSlugsCache = new Map();
/** Slugs of a language = the JSON files in its guides folder (display order is `priority` in the guide). */
const getGuideSlugs = (lang = DEFAULT_LANGUAGE) => {
    if (!guideSlugsCache.has(lang)) {
        const dir = lang === DEFAULT_LANGUAGE ? GUIDES_DIR : path.join(GUIDES_DIR, lang);
        const slugs = fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => name.endsWith('.json')).map((name) => name.slice(0, -5)).sort() : [];
        guideSlugsCache.set(lang, slugs);
    }
    return guideSlugsCache.get(lang);
};
const guideHubUrl = (lang = DEFAULT_LANGUAGE) => `${SITE_URL}${guidesPathFor(lang)}`;
const guideUrlForSlug = (slug, lang = DEFAULT_LANGUAGE) => `${guideHubUrl(lang)}${slug}/`;
const guideHubOutputPath = (lang = DEFAULT_LANGUAGE) => path.join(ROOT_DIR, guidesPathFor(lang), 'index.html');
const guideOutputPathFor = (slug, lang = DEFAULT_LANGUAGE) => path.join(ROOT_DIR, guidesPathFor(lang), slug, 'index.html');
const GUIDES_HUB_URL = guideHubUrl();
const getGuideHubAlternates = () => GUIDES_INDEXED_LANGUAGES.map((lang) => ({ lang, hreflang: lang, url: guideHubUrl(lang) }));
const getGuideAlternates = (slug, lang = DEFAULT_LANGUAGE) => {
    const versions = GUIDES_INDEXED_LANGUAGES.filter((l) => getGuideSlugs(l).includes(slug));
    return (versions.includes(lang) ? versions : [lang]).map((l) => ({ lang: l, hreflang: l, url: guideUrlForSlug(slug, l) }));
};
const GUIDE_HUBS = GUIDES_INDEXED_LANGUAGES.map((lang) => ({ lang, url: guideHubUrl(lang), outputPath: guideHubOutputPath(lang) }));
const GUIDE_URLS = GUIDES_INDEXED_LANGUAGES.flatMap((lang) =>
    getGuideSlugs(lang).map((slug) => ({ slug, lang, url: guideUrlForSlug(slug, lang), outputPath: guideOutputPathFor(slug, lang) }))
);

const ADDITIONAL_URLS = [`${SITE_URL}llms.txt`, SITE_ABOUT_URL, ...GUIDE_HUBS.map(({ url }) => url), ...GUIDE_URLS.map(({ url }) => url)];

/** JSON-LD AggregateRating — sync with App Store (sum of storefront rating counts). */
const SCHEMA_AGGREGATE_RATING_VALUE = 4.5;
const SCHEMA_AGGREGATE_RATING_COUNT = 290;
const SCHEMA_AGGREGATE_BEST_RATING = 5;
const SCHEMA_AGGREGATE_WORST_RATING = 1;

/** Values every page gets as `meta.<name>` (website-deploy: SHARED_SITE_META). */
const SHARED_SITE_META = {
    // site_preview.png of every language
    og_image_width: '1200',
    og_image_height: '630',
    about_url: SITE_ABOUT_URL,
    app_version: APP_VERSION,
    app_file_size: APP_FILE_SIZE,
    app_min_ios: APP_MIN_IOS,
    rating_value: SCHEMA_AGGREGATE_RATING_VALUE,
    rating_count: SCHEMA_AGGREGATE_RATING_COUNT,
    aggregate_rating_ld: {
        '@type': 'AggregateRating',
        ratingValue: SCHEMA_AGGREGATE_RATING_VALUE,
        ratingCount: SCHEMA_AGGREGATE_RATING_COUNT,
        bestRating: SCHEMA_AGGREGATE_BEST_RATING,
        worstRating: SCHEMA_AGGREGATE_WORST_RATING
    },
    organization_ld: { '@context': 'https://schema.org', ...ORGANIZATION_LD }
};

module.exports = {
    SITE_URL,
    URLS,
    DEFAULT_LANGUAGE,
    LANGUAGES,
    EXPECTED_JSON_LD_TYPES,
    INDEX_NOW_KEY,
    ADDITIONAL_URLS,
    APP_STORE_APP_URL,
    // names read by website-deploy
    APP_STORE_URL: APP_STORE_APP_URL,
    FOOTER_PRIVACY_URL: SITE_PRIVACY_URL,
    FOOTER_TERMS_URL: SITE_TERMS_URL,
    SHARED_SITE_META,
    SITE_PRIVACY_URL,
    SITE_TERMS_URL,
    SUPPORT_MAILTO_URL,
    APP_PUBLISHER,
    SUPPORT_EMAIL,
    DEVELOPER_NAME,
    DEVELOPER_SITE_URL,
    APP_STORE_DEVELOPER_URL,
    SITE_ABOUT_URL,
    ORGANIZATION_ID,
    ORGANIZATION_LD,
    APP_VERSION,
    APP_FILE_SIZE,
    SCHEMA_AGGREGATE_RATING_VALUE,
    SCHEMA_AGGREGATE_RATING_COUNT,
    SCHEMA_AGGREGATE_BEST_RATING,
    SCHEMA_AGGREGATE_WORST_RATING,
    APP_MIN_IOS,
    APP_RATING_US_VALUE,
    APP_RATING_US_COUNT,
    GUIDES_PATH,
    GUIDES_LANGUAGES,
    GUIDES_INDEXED_LANGUAGES,
    isGuidesIndexed,
    guidesPathFor,
    GUIDES_DIR,
    GUIDE_LANGUAGES,
    GUIDE_NOINDEX_LANGUAGES,
    GUIDE_HUBS,
    GUIDE_URLS,
    GUIDES_HUB_URL,
    getGuideSlugs,
    guideHubUrl,
    guideUrlForSlug,
    guideHubOutputPath,
    guideOutputPathFor,
    getGuideHubAlternates,
    getGuideAlternates
};