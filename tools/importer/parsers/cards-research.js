/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-research (blog template).
 * Source: russellinvestments.com/us/blog/* — #BlogPostRelated .ga-related-content
 *   <hr><p class="delta"><strong><span>Related content:</span></strong></p>
 *   <p class="info-message">Sorry, there are no posts available.</p>   (no current page has items;
 *   the cleanup transformer drops #BlogPostRelated when it has no links)
 * Items are not present in any cached page, so item detection is defensive: every post title
 * link (any link that is not an author / tag / category filter link) anchors one item, whose
 * container is the largest ancestor holding only that title link.
 * Model (xwalk, container): cards-research-item { image (reference) + imageAlt | text (richtext:
 *   date <p>, linked <h3> title) | authorImage (reference) + authorImageAlt | author (richtext) }
 * The "Related content:" label stays as default content (heading) before the block.
 * No items -> the element is removed.
 */

const SITE_ORIGIN = /^https?:\/\/(www\.)?russellinvestments\.com(?=\/)/i;
const FILTER_LINK = /[?&](authorIds|topicIds|mainCategoryIds|categoryIds|tagIds)=/i;
const DATE_RE = /^(?:[A-Z][a-z]+\.? \d{1,2}, \d{4}|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2})$/;

const clean = (text) => (text || '').replace(/\s+/g, ' ').trim();
const relHref = (href) => (href || '').replace(SITE_ORIGIN, '');

function isTitleLink(a) {
  const href = a.getAttribute('href') || '';
  return href && !href.startsWith('#') && !FILTER_LINK.test(href)
    && !a.closest('[class*="author"]') && clean(a.textContent);
}

function findItems(element) {
  const titleLinks = [...element.querySelectorAll('a[href]')].filter(isTitleLink);
  // Pair title links that point to the same post (e.g. image link + title link) by href.
  const seen = new Set();
  const anchors = titleLinks.filter((a) => {
    const key = relHref(a.getAttribute('href'));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const hrefs = new Set(anchors.map((a) => relHref(a.getAttribute('href'))));
  return anchors.map((a) => {
    const href = relHref(a.getAttribute('href'));
    let item = a;
    while (item.parentElement && item.parentElement !== element) {
      const parent = item.parentElement;
      const others = [...parent.querySelectorAll('a[href]')]
        .filter(isTitleLink)
        .some((l) => relHref(l.getAttribute('href')) !== href && hrefs.has(relHref(l.getAttribute('href'))));
      if (others) break;
      item = parent;
    }
    return { item, link: a, href };
  });
}

function buildItemRow(document, { item, link, href }) {
  // Title: prefer a heading in the item, else the link text
  const headingEl = item.querySelector('h1, h2, h3, h4, h5, h6, [class*="title"]');
  const titleText = clean((headingEl && headingEl.textContent) || link.textContent);

  // Date
  const dateEl = item.querySelector('[class*="date"]')
    || [...item.querySelectorAll('span, p, div, time')].find((el) => !el.children.length
      && DATE_RE.test(clean(el.textContent)));
  const date = dateEl ? clean(dateEl.textContent) : '';

  // Author(s)
  const authorLinks = [...item.querySelectorAll('a[href*="authorIds="]')].filter((a) => clean(a.textContent));
  const authorEls = authorLinks.length ? authorLinks
    : [...item.querySelectorAll('[class*="author"]')].filter((el) => !el.parentElement.closest('[class*="author"]') && clean(el.textContent));

  // Images: first image not inside the author byline is the card image
  const imgs = [...item.querySelectorAll('img[src]')];
  const cardImg = imgs.find((img) => !img.closest('[class*="author"]'));
  const authorImg = imgs.find((img) => img !== cardImg && img.closest('[class*="author"]'));

  const imageCell = document.createDocumentFragment();
  if (cardImg) {
    imageCell.appendChild(document.createComment(' field:image '));
    imageCell.appendChild(cardImg);
  }

  const textCell = document.createDocumentFragment();
  textCell.appendChild(document.createComment(' field:text '));
  if (date) {
    const p = document.createElement('p');
    p.textContent = date;
    textCell.appendChild(p);
  }
  const h3 = document.createElement('h3');
  const a = document.createElement('a');
  a.setAttribute('href', href);
  a.textContent = titleText;
  h3.appendChild(a);
  textCell.appendChild(h3);

  const authorImageCell = document.createDocumentFragment();
  if (authorImg) {
    authorImageCell.appendChild(document.createComment(' field:authorImage '));
    authorImageCell.appendChild(authorImg);
  }

  const authorCell = document.createDocumentFragment();
  if (authorEls.length) {
    authorCell.appendChild(document.createComment(' field:author '));
    authorEls.forEach((el) => {
      const p = document.createElement('p');
      const name = clean(el.textContent).replace(/^by\s+/i, '');
      if (el.matches('a[href]')) {
        const authorLink = document.createElement('a');
        authorLink.setAttribute('href', relHref(el.getAttribute('href')));
        authorLink.textContent = name;
        p.appendChild(authorLink);
      } else {
        p.textContent = name;
      }
      authorCell.appendChild(p);
    });
  }

  return [imageCell, textCell, authorImageCell, authorCell];
}

export default function parse(element, { document }) {
  const items = findItems(element);
  if (!items.length) {
    element.remove();
    return;
  }

  // Section label ("Related content:") -> default content heading before the block
  const labelEl = element.querySelector('p.delta, h2, h3');
  const label = labelEl && !labelEl.querySelector('a[href]') ? clean(labelEl.textContent).replace(/:$/, '') : '';

  const cells = items.map((entry) => buildItemRow(document, entry));

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-research', cells });
  if (label) {
    const heading = document.createElement('h2');
    heading.textContent = label;
    element.before(heading);
  }
  element.replaceWith(block);
}
