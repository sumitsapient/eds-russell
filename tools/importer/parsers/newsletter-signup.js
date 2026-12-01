/* eslint-disable */
/* global WebImporter */

/**
 * Parser for newsletter-signup (blog template).
 * Source: russellinvestments.com/us/blog/* — .blog-subscribe-component (absent on CA / CN blogs)
 *   <div class="u-label-…">Subscribe</div>
 *   <form class="ga-form ga-subscribe elq-form">
 *     <label class="elq-label visually-hidden">Email Address</label><input class="elq-item-input">
 *     <label class="elq-label visually-hidden">Content Preferences</label>
 *     <div class="field-control-wrapper radioButtons"><div><label><input><span>All Russell Research</span></label></div>…</div>
 *     <div id="elq-FormLastRow"><label>address1</label>…</div>   (honeypot, ignored)
 *     <button type="submit"><span class="MuiButton-label">Subscribe</span></button>
 *   </form>
 * Model (xwalk, simple block): heading (text) | placeholder (text) | options (richtext <ul>) | buttonLabel (text)
 */

const clean = (text) => (text || '').replace(/\s+/g, ' ').trim();

function textCell(document, field, value) {
  const cell = document.createDocumentFragment();
  if (value) {
    cell.appendChild(document.createComment(` field:${field} `));
    cell.appendChild(document.createTextNode(value));
  }
  return cell;
}

export default function parse(element, { document }) {
  const form = element.querySelector('form') || element;

  // Heading: the panel label above the form
  const headingEl = element.querySelector(':scope > [class*="label"]')
    || [...element.children].find((el) => el.tagName !== 'FORM' && clean(el.textContent));
  const heading = headingEl ? clean(headingEl.textContent) : '';

  // Email placeholder: the (visually hidden) label of the email input
  const fieldLabels = [...form.querySelectorAll('label.elq-label')]
    .filter((label) => !label.closest('#elq-FormLastRow, .radioButtons'));
  const emailLabel = fieldLabels.find((label) => /e-?mail/i.test(label.textContent)) || fieldLabels[0];
  const placeholder = emailLabel ? clean(emailLabel.textContent) : '';

  // Options: radio button labels
  const options = [...form.querySelectorAll('.radioButtons label, .checkbox-aligned')]
    .filter((label, i, all) => all.indexOf(label) === i)
    .map((label) => clean(label.textContent))
    .filter(Boolean);

  // Button label
  const button = form.querySelector('button[type="submit"], button, input[type="submit"]');
  let buttonLabel = '';
  if (button) {
    const labelEl = button.querySelector('.MuiButton-label') || button;
    buttonLabel = clean(labelEl.textContent) || clean(button.getAttribute('value'));
  }

  const cells = [];
  cells.push([textCell(document, 'heading', heading)]);
  cells.push([textCell(document, 'placeholder', placeholder)]);

  const optionsCell = document.createDocumentFragment();
  if (options.length) {
    optionsCell.appendChild(document.createComment(' field:options '));
    const ul = document.createElement('ul');
    options.forEach((option) => {
      const li = document.createElement('li');
      li.textContent = option;
      ul.appendChild(li);
    });
    optionsCell.appendChild(ul);
  }
  cells.push([optionsCell]);

  cells.push([textCell(document, 'buttonLabel', buttonLabel)]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'newsletter-signup', cells });
  element.replaceWith(block);
}
