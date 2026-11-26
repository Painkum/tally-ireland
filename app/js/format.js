// Number formatting, HTML escaping and the source line every figure carries.

const whole = new Intl.NumberFormat('en-IE');

export const num = (n) => whole.format(Math.round(n));
export const pct = (x, digits = 1) => `${(x * 100).toFixed(digits)}%`;
export const signedPct = (x, digits = 1) => `${x >= 0 ? '+' : '−'}${Math.abs(x * 100).toFixed(digits)}%`;
export const millions = (n, digits = 2) => `${(n / 1e6).toFixed(digits)}m`;

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** The small "Source: …, year" line under a figure or chart. */
export function sourceLine(source, extra = '') {
  return `<p class="source"><span>Source</span> ${esc(source.name)}${source.year ? `, ${esc(source.year)}` : ''}${extra ? ` · ${esc(extra)}` : ''}</p>`;
}

/** A headline figure card that links to the page explaining it. */
export function statCard({ label, value, note, href, source, tone = '' }) {
  return `<a class="stat ${tone}" href="${href}">
    <span class="stat-label">${esc(label)}</span>
    <strong class="stat-value">${esc(value)}</strong>
    <span class="stat-note">${esc(note)}</span>
    <span class="stat-src">${esc(source.name.split(',')[0])} · ${esc(source.year)}</span>
  </a>`;
}
