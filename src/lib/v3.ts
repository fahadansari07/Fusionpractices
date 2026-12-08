// Applies the Website content v3 (SEO and GEO) copy to the imported Divi markup without touching its layout:
// each swap replaces the inner HTML of the next text element (heading, paragraph, list item, link, button)
// whose text starts with the given prefix. Swaps run in page order; a swap that matches nothing fails the build.
import { refs, type V3 } from '../data/content-v3';

const ent: Record<string, string> = { amp: '&', quot: '"', nbsp: ' ', lt: '<', gt: '>', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', ndash: '-', mdash: '-', hellip: '...', '#039': "'" };
export const text = (html: string) => html
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&([a-z]+|#039);/gi, (m, e) => ent[e.toLowerCase()] ?? m)
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
  .replace(/\s+/g, ' ').trim();

// {7} in copy becomes a numbered citation linking to the PDF's reference list.
export const cite = (s: string) => s.replace(/\{(\d+)\}/g, (m, n) => (refs[+n]
  ? `<sup class="cite"><a href="${refs[+n]}" target="_blank" rel="noopener" title="Source ${n} (opens in a new tab)">[${n}]</a></sup>` : m));

// Text elements, plus leaf <div>s holding bare text (some Divi modules have no <p>).
const block = /<(h[1-6]|p|li|td|a|button|figcaption|div)\b([^>]*)>([\s\S]*?)<\/\1>/g;
const container = /<\/?(div|p|h[1-6]|li|ul|ol|a|section|img|iframe|form)\b/;

export function swap(html: string, swaps: V3['swap'], where: string) {
  let at = 0;
  for (const [from, to] of swaps) {
    const key = text(from);
    block.lastIndex = at;
    let m: RegExpExecArray | null;
    let hit = false;
    while ((m = block.exec(html))) {
      if ((m[1] === 'div' && container.test(m[3])) || !text(m[3]).startsWith(key)) { block.lastIndex = m.index + m[1].length + 1; continue; }
      // "^ " inserts new copy before the element; "+ " after it (after the whole list for a list item). The element stays.
      if (/^[+^] /.test(to)) {
        const add = cite(to.slice(2));
        const list = m[1] === 'li' ? html.slice(m.index).search(/<\/[uo]l>/) : -1;
        const pos = to[0] === '^' ? m.index : list >= 0 ? m.index + list + 5 : m.index + m[0].length;
        html = html.slice(0, pos) + add + html.slice(pos);
        at = pos + add.length;
        hit = true;
        break;
      }
      // "## " promotes a paragraph styled as a heading to a real H2 (question-style headings), keeping its style.
      // "# " makes this heading the page H1; the previous H1 becomes an H2 (same tag length, so offsets hold).
      const tag = to.startsWith('## ') ? 'h2' : to.startsWith('# ') ? 'h1' : m[1];
      if (tag === 'h1' && m[1] !== 'h1') html = html.replace(/<h1([\s>][\s\S]*?)<\/h1>/g, '<h2$1</h2>');
      // An element that only wraps a link keeps the link; just its text changes.
      const link = m[3].match(/^\s*(<a\b[^>]*>)[\s\S]*<\/a>\s*$/)?.[1];
      const inner = cite(to.replace(/^#{1,2} /, ''));
      const out = to === '' ? '' : `<${tag}${m[2]}>${link ? `${link}${inner}</a>` : inner}</${tag}>`;
      html = html.slice(0, m.index) + out + html.slice(m.index + m[0].length);
      at = m.index + out.length;
      hit = true;
      break;
    }
    if (!hit) throw new Error(`content-v3: no text starting "${key}" after the previous swap on ${where}`);
  }
  return html;
}

// The answer-first summary sits directly under the hero; FAQs close the page before the footer.
export const introSection = (intro: string, h1?: string) =>
  `<section class="s answer-first"><div class="r"><div class="c"><div class="m text">${h1 ? `<h1>${h1}</h1>` : ''}<p class="lead">${cite(intro)}</p></div></div></div></section>`;

// With a new page H1, the live H1 stays as a section heading (H2, same look).
export const demoteH1 = (html: string) => html.replace(/<h1([\s>][\s\S]*?)<\/h1>/, '<h2$1</h2>');

export const faqSection = (faqs: V3['faqs']) => faqs.length
  ? `<section class="s faq"><div class="r"><div class="c"><div class="m text"><h2>Frequently asked questions</h2></div>`
    + faqs.map(([q, a]) => `<details class="toggle faq-item"><summary>${q}</summary><p>${cite(a)}</p></details>`).join('')
    + `</div></div></section>` : '';

export const faqJsonLd = (faqs: V3['faqs'], url: string) => faqs.length ? [{
  '@type': 'FAQPage', '@id': `${url}#faq`,
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: text(a.replace(/\{\d+\}/g, '')) } })),
}] : [];

// End index of the element opening at `start` (balanced <div> counting).
const closeDiv = (html: string, start: number) => {
  const re = /<div\b|<\/div>/g;
  re.lastIndex = start;
  let depth = 0;
  for (let m; (m = re.exec(html));) if ((depth += m[0] === '</div>' ? -1 : 1) === 0) return re.lastIndex;
  return -1;
};

// Removes a person's profile column (found by the name heading) and shares its width among the rest of the row,
// so the row stays full width.
export function dropPerson(html: string, name: string, where: string) {
  const at = html.search(new RegExp(`<h[2-6][^>]*>(?:\\s|<[^>]+>)*${name}(?:\\s|<[^>]+>)*</h[2-6]>`));
  const col = html.lastIndexOf('<div class="c"', at);
  const row = html.lastIndexOf('<div class="r"', col);
  if (at < 0 || col < 0 || row < 0) throw new Error(`content-v3: no profile "${name}" on ${where}`);
  // A section that holds only this profile (one heading) goes entirely.
  const sec = html.lastIndexOf('<section', at), secEnd = html.indexOf('</section>', at) + '</section>'.length;
  if ((html.slice(sec, secEnd).match(/<h[1-6][\s>]/g) ?? []).length === 1) return html.slice(0, sec) + html.slice(secEnd);
  const rowEnd = closeDiv(html, row);
  let inner = html.slice(row, rowEnd);
  inner = inner.slice(0, col - row) + inner.slice(closeDiv(html, col) - row);
  const n = (inner.match(/<div class="c"/g) ?? []).length;
  inner = inner.replace(/(<div class="c" style="[^"]*--w:)[\d.]+%/g, `$1${(100 / n).toFixed(2)}%`);
  return html.slice(0, row) + inner + html.slice(rowEnd);
}
