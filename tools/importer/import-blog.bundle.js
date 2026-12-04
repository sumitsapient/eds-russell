/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-blog.js
  var import_blog_exports = {};
  __export(import_blog_exports, {
    default: () => import_blog_default
  });

  // tools/importer/parsers/article-meta.js
  var SITE_ORIGIN = /^https?:\/\/(www\.)?russellinvestments\.com(?=\/)/i;
  var clean = (text) => (text || "").replace(/\s+/g, " ").trim();
  function authorParagraphs(element, document) {
    const paragraphs = [];
    const links = [...element.querySelectorAll("a[href]")].filter((a) => clean(a.textContent));
    links.forEach((a) => {
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.setAttribute("href", a.getAttribute("href").replace(SITE_ORIGIN, ""));
      link.textContent = clean(a.textContent);
      p.appendChild(link);
      paragraphs.push(p);
    });
    if (paragraphs.length) return paragraphs;
    const byline = clean(element.textContent);
    const match = byline.match(/\bby\s+(.+)$/i);
    if (match) {
      match[1].split(/\s+and\s+/i).map(clean).filter(Boolean).forEach((name) => {
        const p = document.createElement("p");
        p.textContent = name;
        paragraphs.push(p);
      });
    }
    return paragraphs;
  }
  function parse(element, { document }) {
    const dateEl = element.querySelector('span[class^="long-date"], span[class*=" long-date"]') || document.querySelector('#BlogPostHeader span[class^="long-date"]');
    const date = dateEl ? clean(dateEl.textContent) : "";
    const cells = [];
    const authors = authorParagraphs(element, document);
    const authorsCell = document.createDocumentFragment();
    if (authors.length) {
      authorsCell.appendChild(document.createComment(" field:authors "));
      authors.forEach((p) => authorsCell.appendChild(p));
    }
    cells.push([authorsCell]);
    const publishedCell = document.createDocumentFragment();
    if (date) {
      publishedCell.appendChild(document.createComment(" field:published "));
      publishedCell.appendChild(document.createTextNode(`Published: ${date}`));
    }
    cells.push([publishedCell]);
    cells.push([""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "article-meta", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tags-chips.js
  var SITE_ORIGIN2 = /^https?:\/\/(www\.)?russellinvestments\.com(?=\/)/i;
  var clean2 = (text) => (text || "").replace(/\s+/g, " ").trim();
  function parse2(element, { document }) {
    const cells = [];
    element.querySelectorAll("a[href]").forEach((a) => {
      const labelEl = a.querySelector(".MuiButton-label") || a;
      const label = clean2(labelEl.textContent);
      if (!label) return;
      const link = document.createElement("a");
      link.setAttribute("href", a.getAttribute("href").replace(SITE_ORIGIN2, ""));
      link.textContent = label;
      const cell = document.createDocumentFragment();
      cell.appendChild(document.createComment(" field:text "));
      cell.appendChild(link);
      cells.push([cell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tags-chips", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/newsletter-signup.js
  var clean3 = (text) => (text || "").replace(/\s+/g, " ").trim();
  function textCell(document, field, value) {
    const cell = document.createDocumentFragment();
    if (value) {
      cell.appendChild(document.createComment(` field:${field} `));
      cell.appendChild(document.createTextNode(value));
    }
    return cell;
  }
  function parse3(element, { document }) {
    const form = element.querySelector("form") || element;
    const headingEl = element.querySelector(':scope > [class*="label"]') || [...element.children].find((el) => el.tagName !== "FORM" && clean3(el.textContent));
    const heading = headingEl ? clean3(headingEl.textContent) : "";
    const fieldLabels = [...form.querySelectorAll("label.elq-label")].filter((label) => !label.closest("#elq-FormLastRow, .radioButtons"));
    const emailLabel = fieldLabels.find((label) => /e-?mail/i.test(label.textContent)) || fieldLabels[0];
    const placeholder = emailLabel ? clean3(emailLabel.textContent) : "";
    const options = [...form.querySelectorAll(".radioButtons label, .checkbox-aligned")].filter((label, i, all) => all.indexOf(label) === i).map((label) => clean3(label.textContent)).filter(Boolean);
    const button = form.querySelector('button[type="submit"], button, input[type="submit"]');
    let buttonLabel = "";
    if (button) {
      const labelEl = button.querySelector(".MuiButton-label") || button;
      buttonLabel = clean3(labelEl.textContent) || clean3(button.getAttribute("value"));
    }
    const cells = [];
    cells.push([textCell(document, "heading", heading)]);
    cells.push([textCell(document, "placeholder", placeholder)]);
    const optionsCell = document.createDocumentFragment();
    if (options.length) {
      optionsCell.appendChild(document.createComment(" field:options "));
      const ul = document.createElement("ul");
      options.forEach((option) => {
        const li = document.createElement("li");
        li.textContent = option;
        ul.appendChild(li);
      });
      optionsCell.appendChild(ul);
    }
    cells.push([optionsCell]);
    cells.push([textCell(document, "buttonLabel", buttonLabel)]);
    const block = WebImporter.Blocks.createBlock(document, { name: "newsletter-signup", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/table.js
  var MAX_COLUMNS = 8;
  function cleanCellContent(cell, document) {
    const container = document.createElement("div");
    [...cell.childNodes].forEach((node) => container.appendChild(node.cloneNode(true)));
    container.querySelectorAll("span, font").forEach((el) => el.replaceWith(...el.childNodes));
    container.querySelectorAll("[style]").forEach((el) => el.removeAttribute("style"));
    container.querySelectorAll("strong, b, em, i").forEach((el) => {
      if (!el.textContent.trim() && !el.querySelector("img, br")) el.remove();
    });
    const trimEdge = (getNode, re) => {
      let node = getNode();
      while (node && node.nodeType === 3) {
        node.textContent = node.textContent.replace(re, "");
        if (node.textContent) break;
        node.remove();
        node = getNode();
      }
    };
    trimEdge(() => container.firstChild, /^\s+/);
    trimEdge(() => container.lastChild, /\s+$/);
    container.querySelectorAll("*").forEach((el) => {
      el.childNodes.forEach((n) => {
        if (n.nodeType === 3) n.textContent = n.textContent.replace(/^\u00a0+|\u00a0+$/g, "");
      });
    });
    return [...container.childNodes];
  }
  function parse4(element, { document }) {
    const rows = [...element.querySelectorAll(":scope > thead > tr, :scope > tbody > tr, :scope > tfoot > tr, :scope > tr")].filter((tr) => tr.closest("table") === element);
    const rowCells = rows.map((tr) => [...tr.children].filter((c) => /^T[DH]$/.test(c.tagName)));
    const columns = Math.min(MAX_COLUMNS, Math.max(1, ...rowCells.map((cs) => cs.length)));
    const cells = [];
    rowCells.forEach((sourceCells) => {
      if (!sourceCells.some((c) => c.textContent.trim() || c.querySelector("img"))) return;
      const row = [];
      for (let i = 0; i < columns; i += 1) {
        const source = sourceCells[i];
        const content = source ? cleanCellContent(source, document) : [];
        const hasContent = content.some((n) => (n.textContent || "").trim() || n.querySelector && n.querySelector("img") || n.nodeName === "IMG");
        if (hasContent) {
          const frag = document.createDocumentFragment();
          frag.appendChild(document.createComment(` field:column${i + 1}text `));
          content.forEach((n) => frag.appendChild(n));
          row.push(frag);
        } else {
          row.push("");
        }
      }
      cells.push(row);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "table", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-research.js
  var SITE_ORIGIN3 = /^https?:\/\/(www\.)?russellinvestments\.com(?=\/)/i;
  var FILTER_LINK = /[?&](authorIds|topicIds|mainCategoryIds|categoryIds|tagIds)=/i;
  var DATE_RE = /^(?:[A-Z][a-z]+\.? \d{1,2}, \d{4}|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2})$/;
  var clean4 = (text) => (text || "").replace(/\s+/g, " ").trim();
  var relHref = (href) => (href || "").replace(SITE_ORIGIN3, "");
  function isTitleLink(a) {
    const href = a.getAttribute("href") || "";
    return href && !href.startsWith("#") && !FILTER_LINK.test(href) && !a.closest('[class*="author"]') && clean4(a.textContent);
  }
  function findItems(element) {
    const titleLinks = [...element.querySelectorAll("a[href]")].filter(isTitleLink);
    const seen = /* @__PURE__ */ new Set();
    const anchors = titleLinks.filter((a) => {
      const key = relHref(a.getAttribute("href"));
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const hrefs = new Set(anchors.map((a) => relHref(a.getAttribute("href"))));
    return anchors.map((a) => {
      const href = relHref(a.getAttribute("href"));
      let item = a;
      while (item.parentElement && item.parentElement !== element) {
        const parent = item.parentElement;
        const others = [...parent.querySelectorAll("a[href]")].filter(isTitleLink).some((l) => relHref(l.getAttribute("href")) !== href && hrefs.has(relHref(l.getAttribute("href"))));
        if (others) break;
        item = parent;
      }
      return { item, link: a, href };
    });
  }
  function buildItemRow(document, { item, link, href }) {
    const headingEl = item.querySelector('h1, h2, h3, h4, h5, h6, [class*="title"]');
    const titleText = clean4(headingEl && headingEl.textContent || link.textContent);
    const dateEl = item.querySelector('[class*="date"]') || [...item.querySelectorAll("span, p, div, time")].find((el) => !el.children.length && DATE_RE.test(clean4(el.textContent)));
    const date = dateEl ? clean4(dateEl.textContent) : "";
    const authorLinks = [...item.querySelectorAll('a[href*="authorIds="]')].filter((a2) => clean4(a2.textContent));
    const authorEls = authorLinks.length ? authorLinks : [...item.querySelectorAll('[class*="author"]')].filter((el) => !el.parentElement.closest('[class*="author"]') && clean4(el.textContent));
    const imgs = [...item.querySelectorAll("img[src]")];
    const cardImg = imgs.find((img) => !img.closest('[class*="author"]'));
    const authorImg = imgs.find((img) => img !== cardImg && img.closest('[class*="author"]'));
    const imageCell = document.createDocumentFragment();
    if (cardImg) {
      imageCell.appendChild(document.createComment(" field:image "));
      imageCell.appendChild(cardImg);
    }
    const textCell2 = document.createDocumentFragment();
    textCell2.appendChild(document.createComment(" field:text "));
    if (date) {
      const p = document.createElement("p");
      p.textContent = date;
      textCell2.appendChild(p);
    }
    const h3 = document.createElement("h3");
    const a = document.createElement("a");
    a.setAttribute("href", href);
    a.textContent = titleText;
    h3.appendChild(a);
    textCell2.appendChild(h3);
    const authorImageCell = document.createDocumentFragment();
    if (authorImg) {
      authorImageCell.appendChild(document.createComment(" field:authorImage "));
      authorImageCell.appendChild(authorImg);
    }
    const authorCell = document.createDocumentFragment();
    if (authorEls.length) {
      authorCell.appendChild(document.createComment(" field:author "));
      authorEls.forEach((el) => {
        const p = document.createElement("p");
        const name = clean4(el.textContent).replace(/^by\s+/i, "");
        if (el.matches("a[href]")) {
          const authorLink = document.createElement("a");
          authorLink.setAttribute("href", relHref(el.getAttribute("href")));
          authorLink.textContent = name;
          p.appendChild(authorLink);
        } else {
          p.textContent = name;
        }
        authorCell.appendChild(p);
      });
    }
    return [imageCell, textCell2, authorImageCell, authorCell];
  }
  function parse5(element, { document }) {
    const items = findItems(element);
    if (!items.length) {
      element.remove();
      return;
    }
    const labelEl = element.querySelector("p.delta, h2, h3");
    const label = labelEl && !labelEl.querySelector("a[href]") ? clean4(labelEl.textContent).replace(/:$/, "") : "";
    const cells = items.map((entry) => buildItemRow(document, entry));
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-research", cells });
    if (label) {
      const heading = document.createElement("h2");
      heading.textContent = label;
      element.before(heading);
    }
    element.replaceWith(block);
  }

  // tools/importer/transformers/russell-cleanup.js
  var TransformHook = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  var TRACKING_ATTRS = [
    "data-cmp-data-layer-enabled",
    "data-cmp-data-layer-name",
    "data-cmp-data-layer",
    "data-cmp-link-accessibility-enabled",
    "data-cmp-link-accessibility-text",
    "data-cmp-clickable"
  ];
  var COMMON_DISCLOSURE_OPENINGS = [
    /^The information, analyses and opinions set forth herein are intended to serve as general information only/i,
    /^Products and services described on this website are intended for United States residents only/i,
    /^Russell Investments is committed to ensuring digital accessibility/i,
    /^Russell Investments' ownership is composed of/i,
    /^On [A-Z][a-z]+ \d{1,2}, \d{4}, Russell Investments Group, Ltd\. \("Russell Investments"\) entered into a definitive agreement/i,
    /^Frank Russell Company is the owner of the Russell trademarks/i,
    /^© Russell Investments Group, LLC\./i
  ];
  function normalizeText(text) {
    return (text || "").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, " ").trim();
  }
  function isCommonDisclosure(text) {
    const normalized = normalizeText(text);
    return COMMON_DISCLOSURE_OPENINGS.some((re) => re.test(normalized));
  }
  function cleanInline(source, document) {
    const KEEP = { STRONG: "strong", B: "strong", EM: "em", I: "em", A: "a", BR: "br", SUP: "sup", SUB: "sub" };
    const copy = (from, to) => {
      from.childNodes.forEach((node) => {
        if (node.nodeType === 3) {
          to.append(document.createTextNode(node.textContent.replace(/\s+/g, " ")));
        } else if (node.nodeType === 1) {
          if (node.classList && node.classList.contains("cmp-link__screen-reader-only")) return;
          const tag = KEEP[node.tagName];
          if (tag) {
            const el = document.createElement(tag);
            if (tag === "a" && node.getAttribute("href")) el.setAttribute("href", node.getAttribute("href"));
            copy(node, el);
            if (tag === "br" || el.textContent.trim()) to.append(el);
          } else {
            copy(node, to);
          }
        }
      });
    };
    const target = document.createElement(source.tagName === "P" ? "p" : source.tagName.toLowerCase());
    copy(source, target);
    const trimEdge = (el, first) => {
      let node = first ? el.firstChild : el.lastChild;
      while (node && node.nodeType === 3 && !node.textContent.trim()) {
        const next = first ? node.nextSibling : node.previousSibling;
        node.remove();
        node = next;
      }
      if (node && node.nodeType === 3) {
        node.textContent = first ? node.textContent.replace(/^\s+/, "") : node.textContent.replace(/\s+$/, "");
      } else if (node && node.nodeType === 1 && node.tagName !== "A") {
        trimEdge(node, first);
      }
    };
    trimEdge(target, true);
    trimEdge(target, false);
    return target;
  }
  function extractPageDisclosures(element, document) {
    const roots = [...element.querySelectorAll(".footerdisclosures")];
    element.querySelectorAll(".cmp-disclosure-cf, .cmp-footer-disclosures").forEach((el) => {
      if (!el.closest(".footerdisclosures")) roots.push(el);
    });
    if (!roots.length) return;
    const paragraphs = [];
    const codes = [];
    roots.forEach((root) => {
      const blocks = [...root.querySelectorAll(".cmp-disclosure-cf__text p, .cmp-disclosure-cf__text ul, .cmp-disclosure-cf__text ol")].filter((el) => !el.parentElement.closest("p, ul, ol"));
      blocks.forEach((el) => {
        if (!normalizeText(el.textContent) || isCommonDisclosure(el.textContent)) return;
        paragraphs.push(cleanInline(el, document));
      });
      const codeEls = root.matches(".cmp-footer-disclosures") ? [root] : [...root.querySelectorAll(".cmp-footer-disclosures")];
      codeEls.forEach((el) => {
        const text = normalizeText(el.textContent);
        if (text) codes.push(text);
      });
    });
    roots.forEach((root) => root.remove());
    if (!paragraphs.length && !codes.length) return;
    const container = document.createElement("div");
    container.className = "footerdisclosures";
    container.append(...paragraphs);
    codes.forEach((code) => {
      const p = document.createElement("p");
      p.textContent = code;
      container.append(p);
    });
    element.append(container);
  }
  function slugify(text) {
    return normalizeText(text).toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
  }
  function prepareJumpLinks(element, document) {
    const links = [...element.querySelectorAll('.anchortab a[href^="#"]')];
    if (!links.length) return;
    const byId = /* @__PURE__ */ new Map();
    element.querySelectorAll("[id]").forEach((el) => {
      if (!byId.has(el.id)) byId.set(el.id, el);
    });
    const HEADING = "h1, h2, h3, h4, h5, h6";
    links.forEach((a) => {
      let id = a.getAttribute("href").slice(1);
      try {
        id = decodeURIComponent(id);
      } catch (e) {
      }
      const target = id && byId.get(id);
      if (!target || target.closest(".anchortab")) return;
      let heading = target.matches(HEADING) ? target : target.querySelector(HEADING);
      if (!heading && target.matches(".cmp-text")) {
        const paras = [...target.children].filter((c) => normalizeText(c.textContent));
        const text = paras.length === 1 && paras[0].tagName === "P" ? normalizeText(paras[0].textContent) : "";
        if (text && text.length <= 80 && !paras[0].querySelector("a, img")) {
          heading = document.createElement("h2");
          heading.textContent = text;
          paras[0].replaceWith(heading);
        }
      }
      if (!heading) return;
      const label = normalizeText(a.textContent).toLowerCase();
      const headingText = normalizeText(heading.textContent).toLowerCase();
      if (!label || headingText === label || headingText.startsWith(label)) return;
      const slug = slugify(heading.textContent);
      if (slug) a.setAttribute("href", `#${slug}`);
    });
  }
  function convertDefaultButtons(element, document) {
    element.querySelectorAll(".button").forEach((wrapper) => {
      if (!wrapper.isConnected || wrapper.closest("table")) return;
      const a = [...wrapper.querySelectorAll("a[href]")].find((link2) => normalizeText(link2.textContent));
      if (!a) return;
      const link = document.createElement("a");
      link.setAttribute("href", a.getAttribute("href"));
      link.textContent = normalizeText(a.textContent);
      const p = document.createElement("p");
      const cls = a.getAttribute("class") || "";
      if (/cmp-button--primary/.test(cls)) {
        const strong = document.createElement("strong");
        strong.append(link);
        p.append(strong);
      } else if (/cmp-button--secondary/.test(cls)) {
        const em = document.createElement("em");
        em.append(link);
        p.append(em);
      } else {
        p.append(link);
      }
      wrapper.replaceWith(p);
    });
  }
  var SOCIAL_NETWORKS = [
    { re: /youtube/i, label: "YouTube" },
    { re: /linkedin/i, label: "LinkedIn" },
    { re: /podcast/i, label: "Podcast" },
    { re: /twitter|x-social/i, label: "X" },
    { re: /facebook/i, label: "Facebook" },
    { re: /instagram/i, label: "Instagram" }
  ];
  function socialLabel(a) {
    const hints = [
      ...[...a.querySelectorAll('[class*="icon-"]')].map((el) => el.getAttribute("class") || ""),
      a.getAttribute("aria-label") || "",
      a.getAttribute("href") || ""
    ];
    for (let i = 0; i < hints.length; i += 1) {
      const match = SOCIAL_NETWORKS.find((n) => n.re.test(hints[i]));
      if (match) return match.label;
    }
    const aria = normalizeText(a.getAttribute("aria-label"));
    return aria ? aria.split(" ")[0] : normalizeText(a.textContent);
  }
  function cleanupBlogPost(element, document) {
    const root = element.querySelector("#BlogPostRoot");
    if (!root) return;
    WebImporter.DOMUtils.remove(element, [
      "#Navigation2021Root",
      "#ForcedAudienceAlertsContainer",
      "#OffSiteLinkDisclaimer",
      "#OffSiteLinkModalBackground",
      "#hidden_clicker",
      ".CoveoForSitecoreContext",
      "#PrintOnlyDisclosures",
      "#BlogPostBodyShare",
      ".ga-share",
      'input[type="hidden"]',
      "#elq-FormLastRow"
    ]);
    const bannerImg = element.querySelector("#BlogPostBanner .ga-banner > img");
    element.querySelectorAll('[class*="printOnly"]').forEach((el) => {
      if (el !== bannerImg && el.isConnected) el.remove();
    });
    const banner = element.querySelector("#BlogPostBanner");
    if (banner) {
      banner.querySelectorAll("img").forEach((img) => {
        if (img !== bannerImg) img.remove();
      });
      banner.querySelectorAll(".ga-banner > div:not(.ga-nav)").forEach((div) => {
        if (!div.querySelector("a[href], h1, h2, h3, p")) div.remove();
      });
      banner.querySelectorAll(".ga-nav").forEach((nav) => {
        const a = nav.querySelector("a[href]");
        if (!a) {
          nav.remove();
          return;
        }
        const label = a.querySelector('[class*="label"]');
        const link = document.createElement("a");
        link.setAttribute("href", a.getAttribute("href"));
        link.textContent = normalizeText((label || a).textContent);
        const p = document.createElement("p");
        p.append(link);
        const host = nav.parentElement;
        nav.remove();
        host.prepend(p);
      });
    }
    element.querySelectorAll(".ga-connect").forEach((connect) => {
      const links = [...connect.querySelectorAll("a[href]")];
      if (!links.length) return;
      const p = document.createElement("p");
      links.forEach((a, i) => {
        const link = document.createElement("a");
        link.setAttribute("href", a.getAttribute("href"));
        link.textContent = socialLabel(a);
        if (i) p.append(" ");
        p.append(link);
      });
      const label = [...connect.querySelectorAll("p, div")].find((el) => !el.querySelector("a") && normalizeText(el.textContent));
      const heading = document.createElement("h2");
      heading.textContent = label ? normalizeText(label.textContent) : "Connect & follow us";
      connect.replaceChildren(heading, p);
    });
    element.querySelectorAll("#BlogPostRelated").forEach((related) => {
      if (!related.querySelector("a[href]")) related.remove();
    });
  }
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      const document = payload && payload.document || element.ownerDocument;
      cleanupBlogPost(element, document);
      extractPageDisclosures(element, document);
      WebImporter.DOMUtils.remove(element, [
        "header.experiencefragment",
        ".cmp-experiencefragment--header",
        "header",
        "footer.experiencefragment",
        ".cmp-experiencefragment--footer",
        "footer"
      ]);
      WebImporter.DOMUtils.remove(element, [
        "#onetrust-consent-sdk",
        "#onetrust-banner-sdk",
        "#onetrust-pc-sdk",
        ".onetrust-pc-dark-filter",
        ".cmp-leave-site-overlay"
      ]);
      WebImporter.DOMUtils.remove(element, [".ghost"]);
      element.querySelectorAll(".embed").forEach((embed) => {
        if (!embed.querySelector("iframe")) {
          embed.remove();
        } else {
          embed.querySelectorAll(".cmp-embed__consent-banner").forEach((b) => b.remove());
        }
      });
      element.querySelectorAll("iframe").forEach((iframe) => {
        if (!iframe.closest(".embed")) iframe.remove();
      });
      WebImporter.DOMUtils.remove(element, [
        ".cmp-hero-image-header__icon-wrapper",
        ".cmp-hero-video-header__double-arrow-wrapper",
        ".svgtemplates",
        '[class*="cmp-svg-templates"]',
        ".cmp-button__arrow",
        ".russell-btn-arrow",
        ".arrows:has(> button.arrow)",
        "svg"
      ]);
      element.querySelectorAll('[class*="cmp-layout-container--bg-graphic"] > .aem-Grid > .image').forEach((img) => img.remove());
      element.querySelectorAll('img[src^="data:image/svg"]').forEach((img) => img.remove());
      WebImporter.DOMUtils.remove(element, [".cmp-link__screen-reader-only"]);
      WebImporter.DOMUtils.remove(element, ["script", "style", "noscript", "link"]);
      prepareJumpLinks(element, document);
    }
    if (hookName === TransformHook.afterTransform) {
      convertDefaultButtons(element, payload && payload.document || element.ownerDocument);
      const nodes = [element, ...element.querySelectorAll("*")];
      nodes.forEach((el) => {
        TRACKING_ATTRS.forEach((attr) => {
          if (el.hasAttribute && el.hasAttribute(attr)) el.removeAttribute(attr);
        });
      });
      WebImporter.DOMUtils.remove(element, [
        "#onetrust-consent-sdk",
        ".cmp-leave-site-overlay",
        ".cmp-link__screen-reader-only",
        "script",
        "style",
        "noscript"
      ]);
    }
  }

  // tools/importer/transformers/russell-sections.js
  var TransformHook2 = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  var MARKER = "data-excat-section-id";
  var FIRST_MARKER = "data-excat-section-first";
  var sectionElements = /* @__PURE__ */ new Map();
  function toArray(selector) {
    if (!selector) return [];
    return Array.isArray(selector) ? selector : [selector];
  }
  function safeQueryAll(root, selector) {
    try {
      return [...root.querySelectorAll(selector)];
    } catch (e) {
      return [];
    }
  }
  function findSectionElement(root, section, claimed) {
    const selectors = toArray(section.selector);
    for (let s = 0; s < selectors.length; s += 1) {
      const matches = safeQueryAll(root, selectors[s]);
      const outermost = matches.filter(
        (el) => !matches.some((other) => other !== el && other.contains(el))
      );
      const found = outermost.find((el) => !claimed.some(
        (c) => c === el || c.contains(el) || el.contains(c)
      ));
      if (found) return found;
    }
    return null;
  }
  function sortByDocumentOrder(entries) {
    return entries.sort((a, b) => {
      if (a.el === b.el) return 0;
      return a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1;
    });
  }
  function transform2(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && Array.isArray(template.sections) ? template.sections : [];
    if (sections.length < 2) return;
    const document = payload && payload.document || element.ownerDocument;
    if (hookName === TransformHook2.beforeTransform) {
      sectionElements = /* @__PURE__ */ new Map();
      const claimed = [];
      const found = [];
      sections.forEach((section) => {
        const el = findSectionElement(element, section, claimed);
        if (el) {
          claimed.push(el);
          found.push({ section, el });
        }
      });
      if (found.length === 0) return;
      sortByDocumentOrder(found);
      for (let i = found.length - 1; i >= 0; i -= 1) {
        const { section, el } = found[i];
        sectionElements.set(section.id, el);
        if (i > 0) {
          const hr = document.createElement("hr");
          hr.setAttribute(MARKER, section.id);
          el.before(hr);
        } else if (section.style) {
          const hr = document.createElement("hr");
          hr.setAttribute(MARKER, section.id);
          hr.setAttribute(FIRST_MARKER, "true");
          el.before(hr);
        }
      }
    }
    if (hookName === TransformHook2.afterTransform) {
      const markers = [...element.querySelectorAll(`hr[${MARKER}]`)];
      const byId = new Map(sections.map((s) => [s.id, s]));
      for (let i = markers.length - 1; i >= 0; i -= 1) {
        const hr = markers[i];
        const section = byId.get(hr.getAttribute(MARKER));
        if (section && section.style) {
          const meta = WebImporter.Blocks.createBlock(document, {
            name: "Section Metadata",
            cells: { style: section.style }
          });
          const el = sectionElements.get(section.id);
          const next = markers[i + 1];
          if (el && el.isConnected && element.contains(el)) {
            el.after(meta);
          } else if (next) {
            next.before(meta);
          } else {
            element.append(meta);
          }
        }
      }
      markers.forEach((hr) => {
        if (hr.hasAttribute(FIRST_MARKER)) {
          hr.remove();
        } else {
          hr.removeAttribute(MARKER);
        }
      });
      sectionElements = /* @__PURE__ */ new Map();
    }
  }

  // tools/importer/import-blog.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "article-meta": parse,
    "tags-chips": parse2,
    "newsletter-signup": parse3,
    "table": parse4,
    "cards-research": parse5
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_blog_default = {
    preprocess: (payload) => {
      markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_blog_exports);
})();
