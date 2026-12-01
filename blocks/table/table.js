/*
 * Table Block
 * Recreates a data table from authored rows/cells.
 * First row is the header row unless the `no-header` option is set.
 * https://www.hlx.live/developer/block-collection/table
 */

import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');
  const hasHeader = !block.classList.contains('no-header');
  const rows = [...block.children];

  // Universal Editor rows always carry all model columns (up to 8): drop trailing
  // columns that are empty in every row so the table only shows authored columns.
  const isEmpty = (cell) => !cell || (!cell.textContent.trim() && !cell.querySelector('img, picture'));
  const columnIsEmpty = (index) => rows.every((row) => isEmpty(row.children[index]));
  let columnCount = Math.max(0, ...rows.map((row) => row.children.length));
  while (columnCount > 1 && columnIsEmpty(columnCount - 1)) {
    columnCount -= 1;
  }

  rows.forEach((row, i) => {
    const isHeader = i === 0 && hasHeader;
    const tr = document.createElement('tr');
    moveInstrumentation(row, tr);

    [...row.children].slice(0, columnCount).forEach((cell) => {
      const td = document.createElement(isHeader ? 'th' : 'td');
      if (isHeader) td.setAttribute('scope', 'col');
      moveInstrumentation(cell, td);
      td.innerHTML = cell.innerHTML;
      tr.append(td);
    });

    if (isHeader) thead.append(tr);
    else tbody.append(tr);
  });

  if (thead.children.length) table.append(thead);
  table.append(tbody);

  // allow keyboard users to scroll wide tables on narrow screens
  block.setAttribute('tabindex', '0');
  block.setAttribute('role', 'region');
  const label = thead.textContent.trim();
  block.setAttribute('aria-label', label ? `Table: ${label}` : 'Table');

  block.replaceChildren(table);
}
