/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tags-chips (blog template).
 * Source: russellinvestments.com/us/blog/* — .blog-tags-component .ga-tags
 *   <a class="… btn btn-tag …" href="/us/blog?topicIds=…"><span class="MuiButton-label"><span>Tax talk</span></span>…</a>
 * Model (xwalk, container): tags-chips-item { text (richtext) } — one row per tag, linked tag text.
 */

const SITE_ORIGIN = /^https?:\/\/(www\.)?russellinvestments\.com(?=\/)/i;

const clean = (text) => (text || '').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];

  element.querySelectorAll('a[href]').forEach((a) => {
    const labelEl = a.querySelector('.MuiButton-label') || a;
    const label = clean(labelEl.textContent);
    if (!label) return;

    const link = document.createElement('a');
    link.setAttribute('href', a.getAttribute('href').replace(SITE_ORIGIN, ''));
    link.textContent = label;

    const cell = document.createDocumentFragment();
    cell.appendChild(document.createComment(' field:text '));
    cell.appendChild(link);
    cells.push([cell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tags-chips', cells });
  element.replaceWith(block);
}
