// Hand-built SVG charts: line, column and horizontal bar. Each returns an SVG string sized by
// viewBox so it scales to its container, with labelled axes and a title for screen readers.

import { esc } from './format.js';

function niceStep(range, target) {
  const raw = range / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag;
}

function ticks(min, max, target = 5) {
  const step = niceStep(max - min || 1, target);
  const out = [];
  for (let v = Math.floor(min / step) * step; v <= max + step * 0.001; v += step) out.push(+v.toFixed(10));
  return out;
}

/** Line chart of [x, y] points. opts: {title, yFormat, xFormat, height, zeroBased, highlightLast} */
export function lineChart(points, opts = {}) {
  const W = 720, H = opts.height ?? 300, L = 64, R = 18, T = 18, B = 34;
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const yMin = opts.zeroBased ? Math.min(0, ...ys) : Math.min(...ys);
  const yt = ticks(yMin, Math.max(...ys));
  const y0 = yt[0], y1 = yt[yt.length - 1];
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const sx = (x) => L + ((x - x0) / (x1 - x0 || 1)) * (W - L - R);
  const sy = (y) => T + (1 - (y - y0) / (y1 - y0 || 1)) * (H - T - B);
  const fy = opts.yFormat ?? String, fx = opts.xFormat ?? String;
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join('');
  const area = `${path}L${sx(x1).toFixed(1)},${sy(y0)}L${sx(x0).toFixed(1)},${sy(y0)}Z`;
  const xt = opts.xTicks ?? xs.filter((_, i) => i % Math.ceil(xs.length / 8) === 0 || i === xs.length - 1);
  const last = points[points.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title ?? 'Line chart')}">
    <title>${esc(opts.title ?? '')}</title>
    ${yt.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${sy(v)}" y2="${sy(v)}"/><text class="axis" x="${L - 8}" y="${sy(v) + 4}" text-anchor="end">${esc(fy(v))}</text>`).join('')}
    ${y0 < 0 && y1 > 0 ? `<line class="zero" x1="${L}" x2="${W - R}" y1="${sy(0)}" y2="${sy(0)}"/>` : ''}
    ${xt.map((x) => `<text class="axis" x="${sx(x)}" y="${H - 10}" text-anchor="middle">${esc(fx(x))}</text>`).join('')}
    <path class="area" d="${area}"/>
    <path class="line" d="${path}"/>
    ${points.map((p) => `<circle class="dot" cx="${sx(p[0])}" cy="${sy(p[1])}" r="3.5"><title>${esc(fx(p[0]))}: ${esc(fy(p[1]))}</title></circle>`).join('')}
    <circle class="dot-last" cx="${sx(last[0])}" cy="${sy(last[1])}" r="6"/>
    <text class="label-last" x="${sx(last[0]) - 10}" y="${sy(last[1]) - 12}" text-anchor="end">${esc(fy(last[1]))}</text>
  </svg>`;
}

/** Column chart of [label, value] pairs; negative values hang below the zero line. */
export function columnChart(items, opts = {}) {
  const W = 720, H = opts.height ?? 280, L = 56, R = 12, T = 22, B = 34;
  const vals = items.map((i) => i[1]);
  const yt = ticks(Math.min(0, ...vals), Math.max(0, ...vals));
  const y0 = yt[0], y1 = yt[yt.length - 1];
  const sy = (y) => T + (1 - (y - y0) / (y1 - y0 || 1)) * (H - T - B);
  const slot = (W - L - R) / items.length, bw = slot * 0.62;
  const fy = opts.yFormat ?? String;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.title ?? 'Column chart')}">
    <title>${esc(opts.title ?? '')}</title>
    ${yt.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${sy(v)}" y2="${sy(v)}"/><text class="axis" x="${L - 8}" y="${sy(v) + 4}" text-anchor="end">${esc(fy(v))}</text>`).join('')}
    ${items.map(([label, v], i) => {
      const x = L + i * slot + (slot - bw) / 2, top = sy(Math.max(v, 0)), h = Math.abs(sy(v) - sy(0));
      const cls = v < 0 ? 'col neg' : i === items.length - 1 ? 'col last' : 'col';
      return `<rect class="${cls}" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="3"><title>${esc(label)}: ${esc(fy(v))}</title></rect>
        <text class="axis" x="${(x + bw / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle">${esc(label)}</text>
        <text class="col-val" x="${(x + bw / 2).toFixed(1)}" y="${(v < 0 ? sy(v) + 14 : top - 6).toFixed(1)}" text-anchor="middle">${esc(fy(v))}</text>`;
    }).join('')}
    <line class="zero" x1="${L}" x2="${W - R}" y1="${sy(0)}" y2="${sy(0)}"/>
  </svg>`;
}

/** Horizontal bars of {label, value, href?}, longest first as given. */
export function barList(items, opts = {}) {
  const max = Math.max(...items.map((i) => Math.abs(i.value)));
  const fv = opts.format ?? String;
  return `<ol class="bars">${items.map((i) => {
    const w = (Math.abs(i.value) / max) * 100;
    const label = i.href ? `<a href="${i.href}">${esc(i.label)}</a>` : esc(i.label);
    return `<li${i.current ? ' class="current"' : ''}><span class="bar-label">${label}</span><span class="bar-track"><span class="bar-fill${i.value < 0 ? ' neg' : ''}" style="width:${w.toFixed(1)}%"></span></span><span class="bar-val">${esc(fv(i.value))}</span></li>`;
  }).join('')}</ol>`;
}
