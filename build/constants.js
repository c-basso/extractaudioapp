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

/** Home page per language: `code` is the site path, `hreflang` the announced language. */
const URLS = LANGUAGES.map((code) => ({
    code,
    // Simplified Chinese only — do not claim zh-Hant for the same URL.
    hreflang: code === 'zh' ? 'zh-Hans' : code,
    url: code === DEFAULT_LANGUAGE ? SITE_URL : `${SITE_URL}${code}/`
}));



// Expected JSON-LD types that should be present on each generated page.
// Keep these lists in sync with the structured data scripts of the templates in `build/`.
const EXPECTED_JSON_LD_TYPES = [
    'SoftwareApplication',
    'Organization',
    'WebSite',
    'HowTo',
    'FAQPage',
    'BreadcrumbList'
];
const EXPECTED_GUIDE_JSON_LD_TYPES = ['Article', 'HowTo', 'FAQPage', 'BreadcrumbList', 'SoftwareApplication', 'Organization'];
const EXPECTED_GUIDES_HUB_JSON_LD_TYPES = ['CollectionPage', 'ItemList', 'BreadcrumbList', 'Organization'];

/** App Store id: llms.txt, site.webmanifest. */
const APP_ID = '6744582065';

const INDEX_NOW_KEY = '310407653a608d4d';

/** App Store listing, the same for all locales: JSON-LD, llms.txt, site.webmanifest. */
const APP_STORE_URL = `https://apps.apple.com/app/id${APP_ID}`;
/**
 * The App Store link on the pages: a campaign link, so App Store Connect → Acquisition → Campaigns shows the
 * downloads that came from the site (`pt` = provider token of the developer account, `ct` = campaign name).
 * Every link is its own campaign, `<language>_<page>_<place>`: `en_home_hero`, `ru_hub_header`, `de_about_aside`,
 * `ru_g_mp4_inline` (a guide: `ct` in its JSON). The tool fills `{lang}`; `{page_key}` and the place are filled in the
 * templates (`{{header.download_url|fill:place=hero|attr}}`).
 */
const APP_STORE_PROVIDER_TOKEN = '118672082';
const APP_STORE_CAMPAIGN_URL = `https://apps.apple.com/app/apple-store/id${APP_ID}?pt=${APP_STORE_PROVIDER_TOKEN}&ct={lang}_{page_key}_{place}&mt=8`;

const FOOTER_PRIVACY_URL = `${SITE_URL}privacy.html`;
const FOOTER_TERMS_URL = `${SITE_URL}terms.html`;

const APP_PUBLISHER = 'c-basso';
const SUPPORT_EMAIL = 'c-basso@ya.ru';
const DEVELOPER_NAME = 'Vladimir Ivakhnenko';
const DEVELOPER_SITE_URL = 'https://c-basso.xyz/';
const APP_STORE_DEVELOPER_URL = 'https://apps.apple.com/us/developer/vladimir-ivakhnenko/id1239180595';
/** "About" page of the default language (build/about-template.html); the other languages: /<lang>/about/, see `extraPages` in website.config.js. */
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

const APP_VERSION = '1.3.9';
/** Download size in MB (App Store listing). Locales show it in their own format: `{app_size} MB`, `{app_size_comma} МБ`. */
const APP_FILE_SIZE_MB = 23.1;
const APP_FILE_SIZE = `${APP_FILE_SIZE_MB} MB`;
/** Minimum iOS version from the App Store listing (see app.md). */
const APP_MIN_IOS = '18.6';

/** Keyword guides. Content lives in `build/guides/<slug>.json` (en) and `build/guides/<lang>/<slug>.json`; pages are written to /guides/<slug>/ and /<lang>/guides/<slug>/. */
const GUIDES_PATH = 'guides/';
const GUIDE_LANGUAGES = [DEFAULT_LANGUAGE, 'ru', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'ko', 'nl', 'pl', 'ro', 'th', 'tr', 'uk', 'vi', 'cs', 'zh', 'da', 'el', 'fi', 'fil', 'he', 'hr', 'hu', 'id', 'ms', 'no', 'sk', 'sv', 'bg', 'sl', 'ca', 'hi', 'bn', 'ta', 'te', 'ml'];
/**
 * Guide languages Google is asked to index: sitemap, hreflang, homepage grid/footer links, ADDITIONAL_URLS.
 * Picked 2026-11-21 from GSC: homepage ≥ 1k impressions / 90 days. Google crawls this site ~10 URLs/day
 * (Discovery 2%), so ~480 guide URLs sat in "Discovered – currently not indexed".
 * The other GUIDE_LANGUAGES are still built, but `noindex, follow`, unlinked from their homepage and not in the sitemap.
 */
const GUIDES_INDEXED_LANGUAGES = [DEFAULT_LANGUAGE, 'ru', 'it', 'fr', 'de', 'ja', 'vi', 'nl', 'es', 'pl', 'tr'];
/** Site-relative guides hub path for a language, e.g. `guides/` or `ru/guides/` (no leading slash). */
const guidesPathFor = (lang) => (lang === DEFAULT_LANGUAGE ? GUIDES_PATH : `${lang}/${GUIDES_PATH}`);

/*
 * Guide API read by the website-deploy standard generator (same names in every site).
 * Every language in GUIDE_LANGUAGES is built; only GUIDES_INDEXED_LANGUAGES are announced:
 * GUIDE_HUBS / GUIDE_URLS (urls.txt) and the hreflang alternates list the indexed languages only;
 * guide and hub pages of GUIDE_NOINDEX_LANGUAGES get `noindex, follow` (`meta.noindex` in the templates).
 */
const GUIDES_DIR = path.join(__dirname, 'guides');
const GUIDE_NOINDEX_LANGUAGES = GUIDE_LANGUAGES.filter((lang) => !GUIDES_INDEXED_LANGUAGES.includes(lang));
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
/** A guide is announced with the same hreflang as the home page of its language. */
const hreflangOf = (lang) => URLS.find(({ code }) => code === lang).hreflang;
const getGuideHubAlternates = () => GUIDES_INDEXED_LANGUAGES.map((lang) => ({ lang, hreflang: hreflangOf(lang), url: guideHubUrl(lang) }));
const getGuideAlternates = (slug, lang = DEFAULT_LANGUAGE) => {
    const versions = GUIDES_INDEXED_LANGUAGES.filter((l) => getGuideSlugs(l).includes(slug));
    return (versions.includes(lang) ? versions : [lang]).map((l) => ({ lang: l, hreflang: hreflangOf(l), url: guideUrlForSlug(slug, l) }));
};
const GUIDE_HUBS = GUIDES_INDEXED_LANGUAGES.map((lang) => ({ lang, url: guideHubUrl(lang), outputPath: guideHubOutputPath(lang) }));
const GUIDE_URLS = GUIDES_INDEXED_LANGUAGES.flatMap((lang) =>
    getGuideSlugs(lang).map((slug) => ({ slug, lang, url: guideUrlForSlug(slug, lang), outputPath: guideOutputPathFor(slug, lang) }))
);

const ADDITIONAL_URLS = [`${SITE_URL}llms.txt`, `${SITE_URL}llms-full.txt`, SITE_ABOUT_URL, ...GUIDE_HUBS.map(({ url }) => url), ...GUIDE_URLS.map(({ url }) => url)];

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
    app_store_id: APP_ID,
    author: DEVELOPER_NAME,
    support_email: SUPPORT_EMAIL,
    developer_site_url: DEVELOPER_SITE_URL,
    developer_store_url: APP_STORE_DEVELOPER_URL,
    app_version: APP_VERSION,
    app_file_size: APP_FILE_SIZE,
    app_size: String(APP_FILE_SIZE_MB),
    app_size_comma: String(APP_FILE_SIZE_MB).replace('.', ','),
    app_min_ios: APP_MIN_IOS,
    rating_value: SCHEMA_AGGREGATE_RATING_VALUE,
    rating_count: SCHEMA_AGGREGATE_RATING_COUNT
};

/** JSON-LD AggregateRating of the app (SoftwareApplication on every page, llms.txt). */
const SOFTWARE_APPLICATION_AGGREGATE_RATING = {
    '@type': 'AggregateRating',
    ratingValue: SCHEMA_AGGREGATE_RATING_VALUE,
    ratingCount: SCHEMA_AGGREGATE_RATING_COUNT,
    bestRating: SCHEMA_AGGREGATE_BEST_RATING,
    worstRating: SCHEMA_AGGREGATE_WORST_RATING
};

/**
 * JSON-LD shared by every language (website-deploy: STRUCTURED_DATA). The locale JSON adds the localized
 * part of the app (`seo.structured_data.software_application`: alternateName, offers.priceCurrency, featureList).
 */
const STRUCTURED_DATA = {
    organization: ORGANIZATION_LD,
    software_application: {
        applicationCategory: 'MultimediaApplication',
        applicationSubCategory: 'Audio',
        operatingSystem: `iOS ${APP_MIN_IOS} or later`,
        image: `${SITE_URL}store/app-icon-512.webp`,
        offers: { '@type': 'Offer', price: '0', availability: 'https://schema.org/InStock' },
        author: { '@type': 'Person', name: DEVELOPER_NAME },
        installUrl: APP_STORE_URL,
        softwareVersion: APP_VERSION,
        fileSize: APP_FILE_SIZE
    },
    webpage: { primaryImageOfPage: `${SITE_URL}screenshots/2.webp` },
    howto: { image: `${SITE_URL}screenshots/2.webp`, totalTime: 'PT1M' }
};

module.exports = {
    SITE_URL,
    URLS,
    DEFAULT_LANGUAGE,
    LANGUAGES,
    INDEX_NOW_KEY,
    ADDITIONAL_URLS,
    EXPECTED_JSON_LD_TYPES,
    EXPECTED_GUIDE_JSON_LD_TYPES,
    EXPECTED_GUIDES_HUB_JSON_LD_TYPES,
    APP_ID,
    APP_STORE_URL,
    APP_STORE_CAMPAIGN_URL,
    SOFTWARE_APPLICATION_AGGREGATE_RATING,
    STRUCTURED_DATA,
    FOOTER_PRIVACY_URL,
    FOOTER_TERMS_URL,
    SHARED_SITE_META,
    DEVELOPER_NAME,
    SITE_ABOUT_URL,
    GUIDES_DIR,
    GUIDE_LANGUAGES,
    GUIDES_INDEXED_LANGUAGES,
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
