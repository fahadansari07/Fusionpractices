// Crawls fusionpractices.com with Playwright and writes one clean JSON record per page/post
// into src/data/pages/. Run: npm run import  (optional: node scripts/import.mjs /about-us/ to redo one URL)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://fusionpractices.com';
const OUT = path.resolve('src/data/pages');
fs.mkdirSync(OUT, { recursive: true });

async function list(type) {
  const all = [];
  for (let page = 1; ; page++) {
    const r = await fetch(`${SITE}/wp-json/wp/v2/${type}?per_page=100&page=${page}&_fields=link,date,modified,title,categories,parent`);
    if (!r.ok) break;
    const items = await r.json();
    all.push(...items);
    if (items.length < 100) break;
  }
  return all;
}

async function categories() {
  const r = await fetch(`${SITE}/wp-json/wp/v2/categories?per_page=100&_fields=id,name,slug`);
  return Object.fromEntries((await r.json()).map((c) => [c.id, c.name]));
}

// Runs inside the browser: turns the Divi DOM into clean, framework-free HTML.
function extract() {
  const root = document.querySelector('.et-l--body') || document.querySelector('.et-l--post') || document.querySelector('#main-content');
  const ORIGIN = location.origin;
  const KEEP = new Set(['H1','H2','H3','H4','H5','H6','P','UL','OL','LI','A','IMG','STRONG','B','EM','I','U','BR','TABLE','THEAD','TBODY','TFOOT','TR','TH','TD','BLOCKQUOTE','FIGURE','FIGCAPTION','HR','SUP','SUB','CODE','PRE','IFRAME','VIDEO','SOURCE']);
  const SKIP = new Set(['SCRIPT','STYLE','NOSCRIPT','SVG','LINK','META','TEMPLATE']);
  const ALWAYS_SHOW = '.et_pb_slider, .et_pb_tabs, .et_pb_toggle, .et_pb_accordion, .slick-slider, .swiper, [class*="wow"]';
  const report = { forms: 0, scripts: [] };
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const attr = (s) => esc(String(s)).replace(/"/g, '&quot;');
  const clear = (c) => !c || c === 'rgba(0, 0, 0, 0)' || c === 'transparent';
  const link = (h) => {
    if (!h) return '';
    try {
      const u = new URL(h, location.href);
      if (u.origin === ORIGIN && !u.pathname.startsWith('/wp-content/')) return u.pathname + u.search + u.hash;
      return u.href;
    } catch { return h; }
  };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display !== 'none' && cs.visibility !== 'hidden') return true;
    return !!el.closest(ALWAYS_SHOW);
  };
  const bgStyle = (el) => {
    const cs = getComputedStyle(el);
    const par = el.querySelector(':scope > .et_parallax_bg_wrap .et_parallax_bg, :scope > .et_parallax_bg');
    const img = par ? getComputedStyle(par).backgroundImage : cs.backgroundImage;
    const s = [];
    if (!clear(cs.backgroundColor)) s.push(`background-color:${cs.backgroundColor}`);
    if (img && img !== 'none') s.push(`background-image:${img.replace(/"/g, "'")};background-size:${par ? 'cover' : cs.backgroundSize};background-position:${cs.backgroundPosition};background-repeat:${cs.backgroundRepeat}`);
    return s;
  };
  const boxStyle = (el) => {
    const cs = getComputedStyle(el);
    const s = bgStyle(el);
    if (s.length) {
      s.push(`padding:${cs.padding}`);
      if (cs.borderRadius !== '0px') s.push(`border-radius:${cs.borderRadius}`);
    }
    if (cs.boxShadow !== 'none') s.push(`box-shadow:${cs.boxShadow}`);
    if (parseFloat(cs.borderTopWidth) > 0) s.push(`border:${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`);
    if (cs.textAlign === 'center' || cs.textAlign === 'right') s.push(`text-align:${cs.textAlign}`);
    s.push(`color:${cs.color}`);
    return s;
  };
  const tone = (el) => (el.classList.contains('et_pb_bg_layout_dark') ? ' dark' : '');
  const idAttr = (el) => (el.id ? ` id="${attr(el.id)}"` : '');
  const kind = (el) => {
    const m = [...el.classList].find((c) => /^et_pb_[a-z_]+$/.test(c) && !/^et_pb_(module|bg_layout|text_align|with|has|section|row|column|css|key|animation|inline|button_alignment)/.test(c));
    return m ? m.replace('et_pb_', '') : 'module';
  };

  function children(el) { return [...el.childNodes].map(walk).join(''); }

  function walk(n) {
    if (n.nodeType === 3) return esc(n.textContent);
    if (n.nodeType !== 1) return '';
    const el = n, tag = el.tagName;
    if (SKIP.has(tag)) {
      if (tag === 'SCRIPT' && el.src) report.scripts.push(el.src);
      return '';
    }
    // Forms (Zoho Campaigns opt-ins): keep as plain HTML forms that post to the same endpoint.
    if (tag === 'FORM') {
      report.forms++;
      return `<form class="lead-form" method="${attr(el.method || 'post')}" action="${attr(el.action)}">${children(el)}</form>`;
    }
    if (tag === 'INPUT') {
      const t = el.type;
      if (t === 'hidden') return el.name ? `<input type="hidden" name="${attr(el.name)}" value="${attr(el.value)}">` : '';
      if (t === 'button' || t === 'submit') return `<button type="submit" class="btn btn-form">${esc(el.value || 'Submit')}</button>`;
      const req = /,true,/.test(el.parentElement?.querySelector('span[id^="dt_"]')?.textContent || '') || el.required;
      return `<input type="${attr(t)}" name="${attr(el.name)}" id="fp-${attr(el.name)}"${el.placeholder ? ` placeholder="${attr(el.placeholder)}"` : ''}${el.maxLength > 0 ? ` maxlength="${el.maxLength}"` : ''}${req ? ' required' : ''}>`;
    }
    if (tag === 'TEXTAREA') return `<textarea name="${attr(el.name)}" id="fp-${attr(el.name)}" rows="4"></textarea>`;
    if (tag === 'SELECT') return `<select name="${attr(el.name)}" id="fp-${attr(el.name)}">${[...el.options].map((o) => `<option value="${attr(o.value)}">${esc(o.text)}</option>`).join('')}</select>`;
    if (tag === 'BUTTON') return el.closest('form') ? `<button type="submit" class="btn btn-form">${esc(el.textContent.trim() || 'Submit')}</button>` : '';
    if (el.getAttribute('name') === 'SIGNUP_FORM_LABEL') {
      const f = el.parentElement.querySelector('input:not([type=hidden]), textarea, select');
      return `<label${f ? ` for="fp-${attr(f.name)}"` : ''}>${esc(el.textContent.trim())}</label>`;
    }
    if (tag === 'SPAN' && !el.children.length && /ETmodules|FontAwesome/i.test(getComputedStyle(el).fontFamily)) return '';
    if (el.classList.contains('slick-cloned') || el.classList.contains('swiper-slide-duplicate')) return '';
    if (el.matches('.screen-reader-text, .et-pb-icon, .dsm_icon_list_icon, [id^="dt_"], #errorMsgDiv, .et_pb_scroll_top, .et-pb-controllers, .et-pb-slider-arrows, .et_pb_ajax_pagination_container .pagination')) return '';
    if (!visible(el)) return '';

    // Structure
    if (el.classList.contains('et_pb_section')) {
      const cs = getComputedStyle(el);
      const s = bgStyle(el);
      s.push(`padding-top:${Math.min(parseFloat(cs.paddingTop), 160)}px;padding-bottom:${Math.min(parseFloat(cs.paddingBottom), 160)}px`);
      return `<section class="s${tone(el)}"${idAttr(el)} style="${attr(s.join(';'))}">${children(el)}</section>`;
    }
    if (el.classList.contains('et_pb_row') || el.classList.contains('et_pb_row_inner')) {
      const s = bgStyle(el);
      const rs = getComputedStyle(el);
      s.push(`max-width:${Math.round(el.getBoundingClientRect().width)}px`, `padding-top:${rs.paddingTop}`, `padding-bottom:${rs.paddingBottom}`);
      return `<div class="r${tone(el)}"${idAttr(el)} style="${attr(s.join(';'))}">${children(el)}</div>`;
    }
    if (el.classList.contains('et_pb_column')) {
      const row = el.parentElement.getBoundingClientRect().width || 1;
      const w = (el.getBoundingClientRect().width / row) * 100;
      const s = bgStyle(el);
      s.push(`--w:${w.toFixed(2)}%`);
      return `<div class="c${tone(el)}"${idAttr(el)} style="${attr(s.join(';'))}">${children(el)}</div>`;
    }
    if (el.classList.contains('rll-youtube-player')) {
      const id = el.dataset.id || el.getAttribute('data-src')?.match(/embed\/([^?]+)/)?.[1];
      return id ? `<div class="embed"><iframe src="https://www.youtube.com/embed/${attr(id)}" title="YouTube video" loading="lazy" allowfullscreen></iframe></div>` : '';
    }
    if (el.classList.contains('et_pb_number_counter')) {
      const v = el.dataset.numberValue || el.querySelector('.percent-value')?.textContent || '';
      const sign = el.querySelector('.percent-sign')?.textContent || '';
      const t = el.querySelector('.title')?.textContent || '';
      const cs = getComputedStyle(el.querySelector('.percent') || el);
      return `<div class="m counter${tone(el)}"><p class="num" style="color:${cs.color}">${esc(v + sign)}</p><h3>${esc(t)}</h3></div>`;
    }
    if (el.classList.contains('et_pb_toggle')) {
      const t = el.querySelector('.et_pb_toggle_title');
      const body = el.querySelector('.et_pb_toggle_content');
      return `<details class="m toggle"><summary>${esc(t?.textContent.trim() || '')}</summary>${body ? children(body) : ''}</details>`;
    }
    if (el.classList.contains('et_pb_tabs')) {
      const titles = [...el.querySelectorAll('.et_pb_tabs_controls li')].map((li) => li.textContent.trim());
      const tabs = [...el.querySelectorAll('.et_pb_tab')];
      return `<div class="m tabs">${tabs.map((t, i) => `<h4>${esc(titles[i] || '')}</h4>${children(t)}`).join('')}</div>`;
    }
    if (el.classList.contains('et_pb_slide')) {
      const s = boxStyle(el);
      return `<div class="slide${tone(el)}" style="${attr(s.join(';'))}">${children(el)}</div>`;
    }
    if (el.classList.contains('et_pb_slider') || el.classList.contains('et_pb_testimonial_slider') || el.classList.contains('slick-slider') || el.matches('[class*="carousel"]:not(.et_pb_module_inner)') && el.classList.contains('et_pb_module')) {
      return `<div class="m slider${tone(el)}"${idAttr(el)}>${children(el)}</div>`;
    }
    if (el.classList.contains('et_pb_button') || el.classList.contains('et_pb_more_button') || el.classList.contains('et_pb_promo_button')) {
      const cs = getComputedStyle(el);
      const s = [`color:${cs.color}`, `background-color:${cs.backgroundColor}`, `border:${cs.borderTopWidth} solid ${cs.borderTopColor}`, `border-radius:${cs.borderRadius}`, `padding:${cs.padding}`, `font-size:${cs.fontSize}`, `font-weight:${cs.fontWeight}`];
      return `<a class="btn" href="${attr(link(el.getAttribute('href')))}" style="${attr(s.join(';'))}">${esc(el.textContent.trim())}</a>`;
    }
    if (el.classList.contains('et_pb_module')) {
      const k = kind(el);
      if (k === 'blog' || el.querySelector(':scope article.et_pb_post')) {
        const urls = [...el.querySelectorAll('article .entry-title a, article a.entry-featured-image-url')].map((a) => link(a.getAttribute('href')));
        const paged = !!el.querySelector('.pagination a, .wp-pagenavi a');
        return `<div class="m blog" data-fp-posts="${attr([...new Set(urls)].join(','))}" data-fp-paged="${paged}"></div>`;
      }
      return `<div class="m ${k}${tone(el)}"${idAttr(el)} style="${attr(boxStyle(el).join(';'))}">${children(el)}</div>`;
    }

    // Content
    if (tag === 'IMG') {
      const src = el.getAttribute('data-lazy-src') || el.currentSrc || el.getAttribute('src') || '';
      if (!src || src.startsWith('data:')) return '';
      const w = Math.round(el.getBoundingClientRect().width) || el.naturalWidth || '';
      const h = Math.round(el.getBoundingClientRect().height) || el.naturalHeight || '';
      return `<img src="${attr(link(src))}" alt="${attr(el.alt || '')}"${w ? ` width="${w}"` : ''}${h ? ` height="${h}"` : ''} loading="lazy" decoding="async">`;
    }
    if (tag === 'IFRAME') {
      const src = el.getAttribute('data-lazy-src') || el.getAttribute('data-src') || el.getAttribute('src') || '';
      if (!src || src.startsWith('about:')) return '';
      const isVideo = /youtube|vimeo|soundcloud/.test(src);
      const f = `<iframe src="${attr(src)}" title="${attr(el.title || 'Embedded content')}" loading="lazy" allowfullscreen${isVideo ? '' : ` style="height:${el.getBoundingClientRect().height || 600}px"`}></iframe>`;
      return isVideo && !/soundcloud/.test(src) ? `<div class="embed">${f}</div>` : f;
    }
    if (KEEP.has(tag)) {
      const t = tag.toLowerCase();
      let a = '';
      if (tag === 'A') {
        const h = el.getAttribute('href');
        if (h) a += ` href="${attr(link(h))}"`;
        if (el.target === '_blank') a += ' target="_blank" rel="noopener"';
      }
      if (/^H[1-6]$/.test(tag)) {
        const cs = getComputedStyle(el);
        a += ` style="${attr(`color:${cs.color};font-size:${cs.fontSize};font-weight:${cs.fontWeight};text-align:${cs.textAlign}`)}"`;
      }
      if (tag === 'P' || tag === 'LI') {
        const cs = getComputedStyle(el), st = [];
        if (cs.fontSize !== '14px') st.push(`font-size:${cs.fontSize}`);
        if (cs.textAlign === 'center' || cs.textAlign === 'right') st.push(`text-align:${cs.textAlign}`);
        if (st.length) a += ` style="${attr(st.join(';'))}"`;
      }
      if ((tag === 'TD' || tag === 'TH') && el.colSpan > 1) a += ` colspan="${el.colSpan}"`;
      if ((tag === 'TD' || tag === 'TH') && el.rowSpan > 1) a += ` rowspan="${el.rowSpan}"`;
      if (tag === 'OL' && el.start > 1) a += ` start="${el.start}"`;
      if (tag === 'SOURCE') return `<source src="${attr(el.src)}" type="${attr(el.type)}">`;
      if (tag === 'VIDEO') a += ' controls preload="none"';
      a += idAttr(el);
      if (tag === 'BR' || tag === 'HR') return `<${t}>`;
      return `<${t}${a}>${children(el)}</${t}>`;
    }
    // Any other wrapper (div/span/...): unwrap but keep block boundaries
    const inner = children(el);
    if (!inner.trim()) return '';
    const d = getComputedStyle(el).display;
    return d === 'inline' || d === 'inline-block' ? inner : `<div>${inner}</div>`;
  }

  const html = root ? walk(root) : '';
  const m = (sel, a = 'content') => document.querySelector(sel)?.getAttribute(a) || '';
  return {
    html: html.replace(/<div>(\s*)<\/div>/g, '').replace(/\s{2,}/g, ' '),
    title: document.title,
    description: m('meta[name="description"]'),
    canonical: m('link[rel="canonical"]', 'href'),
    ogImage: m('meta[property="og:image"]'),
    ogType: m('meta[property="og:type"]'),
    published: m('meta[property="article:published_time"]'),
    modified: m('meta[property="article:modified_time"]'),
    h1: document.querySelector('h1')?.textContent.trim() || '',
    report,
  };
}

async function settle(page) {
  // Scroll to the bottom in steps so lazy images, iframes and counters load.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
}

const only = process.argv.slice(2);
const [pages, posts, cats] = await Promise.all([list('pages'), list('posts'), categories()]);
let jobs = [
  ...pages.map((p) => ({ ...p, type: 'page' })),
  ...posts.map((p) => ({ ...p, type: 'post', categories: (p.categories || []).map((c) => cats[c]).filter(Boolean) })),
];
const fileFor = (p) => path.join(OUT, (p.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'index') + '.json');
if (only.includes('--missing')) jobs = jobs.filter((j) => !fs.existsSync(fileFor(new URL(j.link).pathname)));
else if (only.length) jobs = jobs.filter((j) => only.includes(new URL(j.link).pathname));
console.log(`Importing ${jobs.length} URLs (${pages.length} pages, ${posts.length} posts)`);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const failed = [];
let done = 0;
async function worker() {
  const page = await ctx.newPage();
  while (jobs.length) {
    const j = jobs.shift();
    const p = new URL(j.link).pathname;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await page.goto(j.link, { waitUntil: 'load', timeout: 90000 });
        await page.waitForTimeout(1500);
        if (!res || res.status() >= 400) throw new Error(`HTTP ${res?.status()}`);
        await settle(page);
        const data = await page.evaluate(extract);
        const rec = { path: p, type: j.type, wpTitle: j.title?.rendered || '', date: j.date, modified: j.modified, categories: j.categories || [], ...data };
        fs.writeFileSync(fileFor(p), JSON.stringify(rec));
        console.log(`[${++done}] ${p}${data.report.forms ? ` (forms: ${data.report.forms})` : ''}`);
        break;
      } catch (e) {
        if (attempt < 3) await page.waitForTimeout(5000 * attempt);
        if (attempt === 3) { failed.push(`${p}: ${e.message}`); console.log(`FAILED ${p}: ${e.message}`); }
      }
    }
  }
  await page.close();
}
await Promise.all(Array.from({ length: +(process.env.WORKERS || 4) }, worker));
await browser.close();
if (failed.length) fs.writeFileSync('import-failures.txt', failed.join('\n'));
console.log(`Done. ${done} written, ${failed.length} failed.`);
