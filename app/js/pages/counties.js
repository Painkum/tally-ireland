// Counties: a searchable, sortable, filterable table of all 26, and a page for each county.

import { barList } from '../charts.js';
import { COUNTIES, NATIONAL, PROVINCES, SOURCES } from '../data.js';
import { esc, num, pct, signedPct, sourceLine } from '../format.js';

const SORTS = {
  population: (a, b) => b.p2022 - a.p2022,
  growth: (a, b) => b.growth - a.growth,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function renderCounties(params) {
  const province = PROVINCES.includes(params.get('province')) ? params.get('province') : 'All';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'population';
  const q = (params.get('q') ?? '').trim().toLowerCase();
  const rows = COUNTIES
    .filter((c) => (province === 'All' || c.province === province) && c.name.toLowerCase().includes(q))
    .sort(SORTS[sort]);
  const total = rows.reduce((s, c) => s + c.p2022, 0);
  const link = (over) => {
    const p = new URLSearchParams({ province, sort, q, ...over });
    if (p.get('province') === 'All') p.delete('province');
    if (!p.get('q')) p.delete('q');
    return `#/counties?${p}`;
  };
  return `
  <header class="page-head">
    <p class="eyebrow">Counties</p>
    <h1>26 counties, side by side</h1>
    <p class="lede">Every county grew between 2016 and 2022. Longford grew fastest; Dublin added the most people.</p>
  </header>

  <section class="panel">
    <form class="filters" data-filter-form>
      <label>Search <input type="search" name="q" value="${esc(q)}" placeholder="e.g. Mayo" autocomplete="off"></label>
      <label>Province
        <select name="province">${['All', ...PROVINCES].map((p) => `<option${p === province ? ' selected' : ''}>${p}</option>`).join('')}</select>
      </label>
      <label>Sort by
        <select name="sort">${Object.keys(SORTS).map((s) => `<option value="${s}"${s === sort ? ' selected' : ''}>${{ population: 'Population 2022', growth: 'Growth since 2016', name: 'Name' }[s]}</option>`).join('')}</select>
      </label>
      <button type="button" class="ghost" data-csv="counties">Download CSV</button>
    </form>
    <p class="result-count">${rows.length} ${rows.length === 1 ? 'county' : 'counties'} · ${num(total)} people · ${pct(total / NATIONAL.population2022)} of the State</p>
    <div class="table-wrap"><table class="data">
      <thead><tr>
        <th><a href="${link({ sort: 'name' })}">County</a></th><th>Province</th>
        <th class="n"><a href="${link({ sort: 'population' })}">2022</a></th><th class="n">2016</th>
        <th class="n"><a href="${link({ sort: 'growth' })}">Growth</a></th>
      </tr></thead>
      <tbody>${rows.map((c) => `<tr><td><a href="#/county/${c.slug}">${c.name}</a></td><td>${c.province}</td><td class="n">${num(c.p2022)}</td><td class="n">${num(c.p2016)}</td><td class="n up">${signedPct(c.growth)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No county matches that search.</td></tr>'}</tbody>
    </table></div>
    ${sourceLine(SOURCES.census2022, 'Census 2016 for the earlier year')}
  </section>

  <section class="panel">
    <h2>Growth since 2016</h2>
    ${barList([...rows].sort(SORTS.growth).map((c) => ({ label: c.name, value: c.growth * 100, href: `#/county/${c.slug}` })), { format: (v) => `+${v.toFixed(1)}%` })}
    ${sourceLine(SOURCES.census2022)}
  </section>`;
}

export function renderCounty(slug) {
  const c = COUNTIES.find((k) => k.slug === slug);
  if (!c) return `<header class="page-head"><h1>County not found</h1><p><a href="#/counties">Back to all counties</a></p></header>`;
  const byPop = [...COUNTIES].sort(SORTS.population), byGrowth = [...COUNTIES].sort(SORTS.growth);
  const peers = COUNTIES.filter((k) => k.province === c.province).sort(SORTS.population);
  return `
  <nav class="crumbs"><a href="#/counties">Counties</a> › <a href="#/counties?province=${encodeURIComponent(c.province)}">${c.province}</a> › ${c.name}</nav>
  <header class="page-head">
    <p class="eyebrow">County ${c.name}</p>
    <h1>${num(c.p2022)} people</h1>
    <p class="lede">${signedPct(c.growth)} since 2016: ${num(c.change)} more residents. ${c.name} is the ${ordinal(byPop.indexOf(c) + 1)} largest county and ${ordinal(byGrowth.indexOf(c) + 1)} fastest-growing.</p>
  </header>
  <section class="stats-grid three">
    <div class="stat static"><span class="stat-label">Share of the State</span><strong class="stat-value">${pct(c.p2022 / NATIONAL.population2022)}</strong><span class="stat-note">of ${num(NATIONAL.population2022)}</span></div>
    <div class="stat static"><span class="stat-label">Population 2016</span><strong class="stat-value">${num(c.p2016)}</strong><span class="stat-note">Census 2016</span></div>
    <div class="stat static"><span class="stat-label">Growth vs the State</span><strong class="stat-value">${signedPct(c.growth)}</strong><span class="stat-note">State: ${signedPct((NATIONAL.population2022 - NATIONAL.population2016) / NATIONAL.population2016)}</span></div>
  </section>
  <section class="panel">
    <h2>${c.province}: counties by population</h2>
    ${barList(peers.map((k) => ({ label: k.name, value: k.p2022, href: `#/county/${k.slug}`, current: k === c })), { format: num })}
    ${sourceLine(SOURCES.census2022)}
  </section>`;
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
