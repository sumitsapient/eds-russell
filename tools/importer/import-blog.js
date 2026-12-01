/* eslint-disable */
/* global WebImporter */

import articleMetaParser from './parsers/article-meta.js';
import tagsChipsParser from './parsers/tags-chips.js';
import newsletterSignupParser from './parsers/newsletter-signup.js';
import tableParser from './parsers/table.js';
import cardsResearchParser from './parsers/cards-research.js';
import russellCleanupTransformer from './transformers/russell-cleanup.js';
import russellSectionsTransformer from './transformers/russell-sections.js';

const PAGE_TEMPLATE = {
  "name": "blog",
  "urls": [
    "https://russellinvestments.com/ca/blog/3-steps-to-becoming-a-trusted-and-sought-after-center-of-influence",
    "https://russellinvestments.com/cn/blog/subjective-long-equity-strategies",
    "https://russellinvestments.com/us/blog/1040-after-tax-wealth",
    "https://russellinvestments.com/us/blog/bulls-vs-bears",
    "https://russellinvestments.com/us/blog/california-state-taxes-investments",
    "https://russellinvestments.com/us/blog/capital-gains-distributions",
    "https://russellinvestments.com/us/blog/cross-currency-basis",
    "https://russellinvestments.com/us/blog/divest-or-not",
    "https://russellinvestments.com/us/blog/is-the-stock-bond-correlation-positive-or-negative",
    "https://russellinvestments.com/us/blog/manager-styles-growth-value",
    "https://russellinvestments.com/us/blog/new-york-state-taxes-investments",
    "https://russellinvestments.com/us/blog/past-performance-no-guarantee-future-results",
    "https://russellinvestments.com/us/blog/private-markets-responsible-investing",
    "https://russellinvestments.com/us/blog/prospecting-ideas-financial-advisors",
    "https://russellinvestments.com/us/blog/stock-market-us-recessions",
    "https://russellinvestments.com/us/blog/tax-drag-seeing-is-believing",
    "https://russellinvestments.com/us/blog/the-60-40-portfolio",
    "https://russellinvestments.com/us/blog/trading-mistakes-holidays",
    "https://russellinvestments.com/us/blog/you-cant-retire-on-a-benchmark"
  ],
  "representativeUrl": "https://russellinvestments.com/us/blog/california-state-taxes-investments",
  "description": "Blog article pages (russellinvestments.com/{locale}/blog/{slug})",
  "blocks": [
    {
      "name": "article-meta",
      "instances": [
        "#BlogPostHeader > div > div:first-child"
      ]
    },
    {
      "name": "tags-chips",
      "instances": [
        ".blog-tags-component .ga-tags"
      ]
    },
    {
      "name": "newsletter-signup",
      "instances": [
        ".blog-subscribe-component"
      ]
    },
    {
      "name": "table",
      "instances": [
        "#BlogPostBody table"
      ]
    },
    {
      "name": "cards-research",
      "instances": [
        "#BlogPostRelated .ga-related-content"
      ]
    }
  ],
  "urlPattern": "/*/blog/*",
  "sections": [
    {
      "id": "rc2",
      "name": "Blog post banner",
      "selector": [
        "#BlogPostBanner"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "#BlogPostBanner .ga-nav a",
        "#BlogPostBanner .ga-banner > img"
      ]
    },
    {
      "id": "rc3-aside",
      "name": "Article sidebar",
      "selector": [
        "#BlogPostRoot .ga-aside",
        ".ri-component-edge .ga-aside"
      ],
      "style": "article-aside",
      "blocks": [
        "article-meta",
        "tags-chips",
        "newsletter-signup"
      ],
      "defaultContent": [
        ".ga-aside > h1",
        ".blog-tags-component > div:first-child",
        ".ga-aside .ga-connect",
        ".ga-aside .blog-disclosures-component"
      ]
    },
    {
      "id": "rc3-body",
      "name": "Article body",
      "selector": [
        "#BlogPostRoot .ga-article #BlogPostBody",
        "#BlogPostBody"
      ],
      "style": "article-body",
      "blocks": [
        "table"
      ],
      "defaultContent": [
        "#BlogPostBody"
      ]
    },
    {
      "id": "rc3-related",
      "name": "Related content",
      "selector": [
        "#BlogPostRelated"
      ],
      "style": null,
      "blocks": [
        "cards-research"
      ],
      "defaultContent": [
        "#BlogPostRelated .ga-related-content p.delta"
      ]
    }
  ]
};

const parsers = {
  'article-meta': articleMetaParser,
  'tags-chips': tagsChipsParser,
  'newsletter-signup': newsletterSignupParser,
  'table': tableParser,
  'cards-research': cardsResearchParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [russellSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections (russell-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [russellCleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    // Blog posts: run cleanup and mark targets before the importer's own pre-transform pass,
    // which strips icon-only links (e.g. the "Connect & follow us" social buttons).
    markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
