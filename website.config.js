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
        // Every locale JSON is complete: a missing key means "not on this page", not "use English".
        localeFallback: false,
        // Who writes the guides: Article.author in JSON-LD.
        author: { name: site.DEVELOPER_NAME, url: site.SITE_ABOUT_URL },
        readingTime: { minMinutes: 2 },
        // The home page grid has 3 columns: the first 12 guides; the footer lists every guide of the language.
        homeGuideCount: 12,
        footerGuideCount: 100,
        // /pt/ is Brazilian Portuguese, /bn/ targets India (og:locale and date format).
        ogLocaleByLanguage: { pt: 'pt_BR', bn: 'bn_IN' },
        // llms.txt is a short index; llms-full.txt has the guide texts, the guides of all 38 languages and the Q&A.
        llmsFull: true,
        // About page → /about/ and /<lang>/about/ in the languages whose guides are indexed (build/about-template.html;
        // every sentence is in the `about` block of the locale JSON)
        extraPages: [{ name: 'about', template: 'about-template.html', languages: site.GUIDES_INDEXED_LANGUAGES, slug: () => 'about/', priority: 0.5 }]
    }
};
