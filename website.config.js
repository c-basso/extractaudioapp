/**
 * This site for the shared `website-deploy` tool: page generation, sitemap, validators, previews,
 * IndexNow, Google Indexing API, Search Console (see website-deploy/README.md). Everything is derived
 * from build/constants.js; templates, partials, locale JSON and guides live in build/.
 */
const site = require('./build/constants');

module.exports = {
    build: {
        site,
        siteName: 'Extract Audio from Video⁺',
        styleCss: 'css/landing.css',
        ogLogo: `${site.SITE_URL}images/logo.webp`,
        // The JSON-LD of the home page is written in build/template.html from the locale JSON, not built by these steps.
        skipHomeSteps: ['lastUpdated', 'webpage', 'organization', 'softwareApplication', 'website', 'howto', 'faq', 'breadcrumb'],
        // Every locale JSON is complete: a missing key means "not on this page", not "use English".
        localeFallback: false,
        // Who writes the guides: Article.author in JSON-LD.
        author: { name: site.DEVELOPER_NAME, url: site.SITE_ABOUT_URL },
        readingTime: { minMinutes: 2 },
        // The home page grid has 3 columns: the first 12 guides; the footer lists every guide of the language.
        homeGuideCount: 12,
        footerGuideCount: 100,
        // <html lang> must equal the hreflang of the page: /no/ is announced as "no", /zh/ as "zh-Hans".
        htmlLangByCode: { no: 'no', zh: 'zh-Hans' },
        // /pt/ is Brazilian Portuguese, /bn/ targets India (og:locale and date format).
        ogLocaleByLanguage: { pt: 'pt_BR', bn: 'bn_IN' },
        // llms.txt and site.webmanifest are edited by hand.
        llms: false,
        webManifest: false,
        // English-only About page → /about/ (build/about-template.html; title and description in `about` of en.json)
        extraPages: [{ name: 'about', template: 'about-template.html', languages: [site.DEFAULT_LANGUAGE], slug: () => 'about/', priority: 0.5 }]
    }
};
