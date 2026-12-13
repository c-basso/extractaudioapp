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
// Keep this list in sync with `build/template.html` structured data scripts.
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
/** English-only "About" page (build/about.js). */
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

/** Footer link label for the About page, per language. */
const ABOUT_LABEL_BY_LANG = {
    en: 'About', ru: 'О разработчике', es: 'Acerca de', fr: 'À propos', de: 'Über uns', it: 'Chi siamo',
    pt: 'Sobre', ja: '開発者について', ko: '소개', nl: 'Over ons', pl: 'O nas', ro: 'Despre', th: 'เกี่ยวกับ',
    tr: 'Hakkında', uk: 'Про розробника', vi: 'Giới thiệu', cs: 'O nás', zh: '关于', da: 'Om os',
    el: 'Σχετικά', fi: 'Tietoa', fil: 'Tungkol sa', he: 'אודות', hr: 'O nama', hu: 'Rólunk', id: 'Tentang',
    ms: 'Tentang', no: 'Om oss', sk: 'O nás', sv: 'Om oss', bg: 'За нас', sl: 'O nas', ca: 'Quant a',
    hi: 'परिचय', bn: 'পরিচিতি', ta: 'எங்களைப் பற்றி', te: 'మా గురించి', ml: 'ഞങ്ങളെക്കുറിച്ച്'
};
const APP_VERSION = '1.3.3';
const APP_FILE_SIZE = '23.1 MB';
/** Minimum iOS version from the App Store listing (see app.md). */
const APP_MIN_IOS = '18.6';

/** US storefront rating shown on the App Store page (see app.md). */
const APP_RATING_US_VALUE = 4.7;
const APP_RATING_US_COUNT = 40;

/** Keyword guides. Content lives in `build/guides/<lang>.js`; pages are written to /guides/<slug>/ (en) and /<lang>/guides/<slug>/. */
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
const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const ROBOTS_NOINDEX = 'noindex, follow';
/** Site-relative guides hub path for a language, e.g. `guides/` or `ru/guides/` (no leading slash). */
const guidesPathFor = (lang) => (lang === DEFAULT_LANGUAGE ? GUIDES_PATH : `${lang}/${GUIDES_PATH}`);

/*
 * Guide API read by the website-deploy standard generator (same names in every site).
 * Every language in GUIDES_LANGUAGES is built; only GUIDES_INDEXED_LANGUAGES are announced:
 * GUIDE_HUBS / GUIDE_URLS (urls.txt) and the hreflang alternates list the indexed languages only.
 */
const GUIDE_LANGUAGES = GUIDES_LANGUAGES;
const getGuideSlugs = (lang = DEFAULT_LANGUAGE) => require(`./guides/${lang}`).map((g) => g.slug);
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

const ADDITIONAL_URLS = [
    `${SITE_URL}llms.txt`,
    SITE_ABOUT_URL,
    ...GUIDES_INDEXED_LANGUAGES.flatMap((lang) => [
        `${SITE_URL}${guidesPathFor(lang)}`,
        ...require(`./guides/${lang}`).map((g) => `${SITE_URL}${guidesPathFor(lang)}${g.slug}/`)
    ])
];

/** JSON-LD AggregateRating — sync with App Store (sum of storefront rating counts). */
const SCHEMA_AGGREGATE_RATING_VALUE = 4.5;
const SCHEMA_AGGREGATE_RATING_COUNT = 290;
const SCHEMA_AGGREGATE_BEST_RATING = 5;
const SCHEMA_AGGREGATE_WORST_RATING = 1;

/**
 * ISO 4217 for JSON-LD Offer.priceCurrency — primary market per locale page.
 * Aligned with typical App Store storefronts for that language.
 */
const PRICE_CURRENCY_BY_LANG = {
    en: 'USD',
    ru: 'RUB',
    es: 'EUR',
    fr: 'EUR',
    de: 'EUR',
    it: 'EUR',
    pt: 'BRL', // /pt/ targets Brazil (pt-BR copy)
    ja: 'JPY',
    ko: 'KRW',
    nl: 'EUR',
    pl: 'PLN',
    ro: 'RON',
    th: 'THB',
    tr: 'TRY',
    uk: 'UAH',
    vi: 'VND',
    cs: 'CZK',
    zh: 'CNY',
    da: 'DKK',
    el: 'EUR',
    fi: 'EUR',
    fil: 'PHP',
    he: 'ILS',
    hr: 'EUR',
    hu: 'HUF',
    id: 'IDR',
    ms: 'MYR',
    no: 'NOK',
    sk: 'EUR',
    sv: 'SEK',
    bg: 'EUR',
    sl: 'EUR',
    ca: 'EUR',
    hi: 'INR',
    bn: 'INR',
    ta: 'INR',
    te: 'INR',
    ml: 'INR'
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
    ABOUT_LABEL_BY_LANG,
    APP_VERSION,
    APP_FILE_SIZE,
    PRICE_CURRENCY_BY_LANG,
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
    ROBOTS_INDEX,
    ROBOTS_NOINDEX,
    guidesPathFor,
    GUIDE_LANGUAGES,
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