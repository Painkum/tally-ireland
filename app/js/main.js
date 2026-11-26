// Tally's router: hash routes to page renderers, the mobile menu, live filters and CSV downloads.

import { CENSUS_SERIES, COUNTIES, INFLATION, UNEMPLOYMENT } from './data.js';
import { renderCounties, renderCounty } from './pages/counties.js';
import { renderEconomy } from './pages/economy.js';
import { renderOverview } from './pages/overview.js';
import { renderPopulation } from './pages/population.js';
import { renderSociety } from './pages/society.js';
import { renderSources } from './pages/sources.js';

const ROUTES = {
  '': { title: 'Overview', render: renderOverview },
  population: { title: 'Population', render: renderPopulation },
  counties: { title: 'Counties', render: renderCounties },
  economy: { title: 'Economy', render: renderEconomy },
  society: { title: 'Society', render: renderSociety },
  sources: { title: 'Sources', render: renderSources },
};

const view = document.getElementById('view');
const nav = document.getElementById('site-nav');
const menuButton = document.getElementById('menu-button');

/** Split "#/counties?sort=growth" into the route name, its argument and its query. */
function parseHash() {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [name, arg] = path.split('/');
  return { name: name ?? '', arg, params: new URLSearchParams(query) };
}

function render() {
  const { name, arg, params } = parseHash();
  let title, html;
  if (name === 'county') {
    const county = COUNTIES.find((c) => c.slug === arg);
    title = county ? `County ${county.name}` : 'County not found';
    html = renderCounty(arg);
  } else {
    const route = ROUTES[name] ?? ROUTES[''];
    title = route.title;
    html = route.render(params);
  }
  view.innerHTML = html;
  document.title = `${title} · Tally: Ireland, counted`;
  const section = name === 'county' ? 'counties' : name;
  for (const a of nav.querySelectorAll('a')) a.toggleAttribute('aria-current', a.dataset.route === section);
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  if (!params.has('q')) window.scrollTo(0, 0);
  else view.querySelector('input[name="q"]')?.focus();
}

/** Filters on the counties page rewrite the hash, so every view has its own link. */
view.addEventListener('input', (e) => {
  const form = e.target.closest('[data-filter-form]');
  if (!form) return;
  const p = new URLSearchParams(new FormData(form));
  if (p.get('province') === 'All') p.delete('province');
  if (!p.get('q')) p.delete('q');
  history.replaceState(null, '', `#/counties?${p}`);
  const caret = e.target.selectionStart;
  render();
  const input = view.querySelector(`[name="${e.target.name}"]`);
  if (input && 'setSelectionRange' in input && input.type === 'search') { input.focus(); input.setSelectionRange(caret, caret); }
});

const CSV = {
  counties: () => [['county', 'province', 'population_2016', 'population_2022', 'growth_pct'], ...COUNTIES.map((c) => [c.name, c.province, c.p2016, c.p2022, (c.growth * 100).toFixed(2)])],
  census: () => [['census_year', 'population'], ...CENSUS_SERIES],
  economy: () => [['year', 'unemployment_rate_pct', 'hicp_inflation_pct'], ...UNEMPLOYMENT.map(([y, u], i) => [y, u, INFLATION[i][1]])],
};

view.addEventListener('click', (e) => {
  const button = e.target.closest('[data-csv]');
  if (!button) return;
  const rows = CSV[button.dataset.csv]();
  const text = rows.map((r) => r.map((v) => (/[",]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  a.download = `tally-${button.dataset.csv}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
});

menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

addEventListener('hashchange', render);
render();
