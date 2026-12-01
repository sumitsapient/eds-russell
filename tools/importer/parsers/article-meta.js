/* eslint-disable */
/* global WebImporter */

/**
 * Parser for article-meta (blog template).
 * Source: russellinvestments.com/us/blog/* — #BlogPostHeader > div > div:first-child
 *   <span class="long-date-…">July 21, 2022</span> | <span>by </span>
 *   <a class="ga-link" href="/us/blog?authorIds=…"><div class="author-…"><div>Name</div></div></a>
 *   [<span>, </span><a …>…</a>]*   (1–3 authors; names may contain commas, e.g. "Tim Halverson, CIMA")
 * Model (xwalk, simple block): authors (richtext) | published (text) | updated (text)
 *   row 1: one <p> per author (linked to the author listing)
 *   row 2: "Published: <date>"
 *   row 3: updated line — not present in the source, left empty
 */

const SITE_ORIGIN = /^https?:\/\/(www\.)?russellinvestments\.com(?=\/)/i;

const clean = (text) => (text || '').replace(/\s+/g, ' ').trim();

function authorParagraphs(element, document) {
  const paragraphs = [];
  const links = [...element.querySelectorAll('a[href]')]
    .filter((a) => clean(a.textContent));
  links.forEach((a) => {
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.setAttribute('href', a.getAttribute('href').replace(SITE_ORIGIN, ''));
    link.textContent = clean(a.textContent);
    p.appendChild(link);
    paragraphs.push(p);
  });
  if (paragraphs.length) return paragraphs;

  // Fallback: unlinked byline "… | by Name[, Name] and Name"
  const byline = clean(element.textContent);
  const match = byline.match(/\bby\s+(.+)$/i);
  if (match) {
    match[1].split(/\s+and\s+/i).map(clean).filter(Boolean).forEach((name) => {
      const p = document.createElement('p');
      p.textContent = name;
      paragraphs.push(p);
    });
  }
  return paragraphs;
}

export default function parse(element, { document }) {
  const dateEl = element.querySelector('span[class^="long-date"], span[class*=" long-date"]')
    || document.querySelector('#BlogPostHeader span[class^="long-date"]');
  const date = dateEl ? clean(dateEl.textContent) : '';

  const cells = [];

  // Row 1: authors
  const authors = authorParagraphs(element, document);
  const authorsCell = document.createDocumentFragment();
  if (authors.length) {
    authorsCell.appendChild(document.createComment(' field:authors '));
    authors.forEach((p) => authorsCell.appendChild(p));
  }
  cells.push([authorsCell]);

  // Row 2: published date line
  const publishedCell = document.createDocumentFragment();
  if (date) {
    publishedCell.appendChild(document.createComment(' field:published '));
    publishedCell.appendChild(document.createTextNode(`Published: ${date}`));
  }
  cells.push([publishedCell]);

  // Row 3: updated date line (not in the source)
  cells.push(['']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'article-meta', cells });
  element.replaceWith(block);
}
