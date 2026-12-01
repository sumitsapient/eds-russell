/* eslint-disable */
/* global WebImporter */

/**
 * Parser for table (blog template).
 * Source: russellinvestments.com/us/blog/the-60-40-portfolio — #BlogPostBody table
 *   <table><tbody><tr><td><span style="font-size:16px"><strong>…</strong></span></td>…</tr>…</table>
 *   First row is the header row (bold <td> cells, no <th>); column count varies.
 * Model (xwalk): every row is a table-row item with up to 8 richtext fields
 *   (column1text … column8text); unused trailing columns are hidden by table.js.
 */

const MAX_COLUMNS = 8;

// Unwraps presentational <span>/<font> wrappers and drops style attributes, keeping
// semantic inline markup (strong, em, a, sup, sub, br, ...).
function cleanCellContent(cell, document) {
  const container = document.createElement('div');
  [...cell.childNodes].forEach((node) => container.appendChild(node.cloneNode(true)));
  container.querySelectorAll('span, font').forEach((el) => el.replaceWith(...el.childNodes));
  container.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
  container.querySelectorAll('strong, b, em, i').forEach((el) => {
    if (!el.textContent.trim() && !el.querySelector('img, br')) el.remove();
  });
  // Trim leading / trailing (non-breaking) spaces and whitespace-only text nodes
  const trimEdge = (getNode, re) => {
    let node = getNode();
    while (node && node.nodeType === 3) {
      node.textContent = node.textContent.replace(re, '');
      if (node.textContent) break;
      node.remove();
      node = getNode();
    }
  };
  trimEdge(() => container.firstChild, /^\s+/);
  trimEdge(() => container.lastChild, /\s+$/);
  container.querySelectorAll('*').forEach((el) => {
    el.childNodes.forEach((n) => {
      if (n.nodeType === 3) n.textContent = n.textContent.replace(/^\u00a0+|\u00a0+$/g, '');
    });
  });
  return [...container.childNodes];
}

export default function parse(element, { document }) {
  const rows = [...element.querySelectorAll(':scope > thead > tr, :scope > tbody > tr, :scope > tfoot > tr, :scope > tr')]
    .filter((tr) => tr.closest('table') === element);

  const rowCells = rows.map((tr) => [...tr.children].filter((c) => /^T[DH]$/.test(c.tagName)));
  const columns = Math.min(MAX_COLUMNS, Math.max(1, ...rowCells.map((cs) => cs.length)));

  const cells = [];
  rowCells.forEach((sourceCells) => {
    if (!sourceCells.some((c) => c.textContent.trim() || c.querySelector('img'))) return;
    const row = [];
    for (let i = 0; i < columns; i += 1) {
      const source = sourceCells[i];
      const content = source ? cleanCellContent(source, document) : [];
      const hasContent = content.some((n) => (n.textContent || '').trim() || (n.querySelector && n.querySelector('img')) || n.nodeName === 'IMG');
      if (hasContent) {
        const frag = document.createDocumentFragment();
        frag.appendChild(document.createComment(` field:column${i + 1}text `));
        content.forEach((n) => frag.appendChild(n));
        row.push(frag);
      } else {
        row.push('');
      }
    }
    cells.push(row);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'table', cells });
  element.replaceWith(block);
}
