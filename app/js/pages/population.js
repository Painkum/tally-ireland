// Population: the census series with a count / change toggle, provinces, and age.

import { columnChart, lineChart } from '../charts.js';
import { CENSUS_SERIES, NATIONAL, SOURCES, provinceTotals } from '../data.js';
import { num, pct, signedPct, sourceLine } from '../format.js';

export function renderPopulation(params) {
  const mode = params.get('view') === 'change' ? 'change' : 'count';
  const n = NATIONAL;
  const changes = CENSUS_SERIES.slice(1).map(([y, p], i) => [String(y), (p - CENSUS_SERIES[i][1]) / CENSUS_SERIES[i][1] * 100]);
  const chart = mode === 'count'
    ? lineChart(CENSUS_SERIES.map(([y, p]) => [y, p / 1e6]), { title: 'Population at each census, millions', yFormat: (v) => `${v.toFixed(1)}m`, xTicks: [1926, 1946, 1961, 1981, 2002, 2022] })
    : columnChart(changes.slice(-9), { title: 'Change since the previous census, %', yFormat: (v) => `${v.toFixed(1)}%` });
  const provinces = provinceTotals();
  return `
  <header class="page-head">
    <p class="eyebrow">Population</p>
    <h1>${num(n.population2022)} people</h1>
    <p class="lede">Up ${num(n.population2022 - n.population2016)} (${signedPct((n.population2022 - n.population2016) / n.population2016)}) on 2016, the fastest growth between two censuses since 2006–2011.</p>
  </header>

  <section class="panel">
    <div class="panel-head">
      <h2>${mode === 'count' ? 'Population at each census' : 'Growth between censuses'}</h2>
      <div class="toggle" role="tablist" aria-label="Chart view">
        <a role="tab" aria-selected="${mode === 'count'}" href="#/population?view=count">Count</a>
        <a role="tab" aria-selected="${mode === 'change'}" href="#/population?view=change">% change</a>
      </div>
    </div>
    ${chart}
    ${sourceLine(SOURCES.censusSeries)}
  </section>

  <section class="panel two-col">
    <div>
      <h2>By province</h2>
      <table class="data">
        <thead><tr><th>Province</th><th class="n">2016</th><th class="n">2022</th><th class="n">Growth</th></tr></thead>
        <tbody>${provinces.map((p) => `<tr><td><a href="#/counties?province=${encodeURIComponent(p.name)}">${p.name}</a></td><td class="n">${num(p.p2016)}</td><td class="n">${num(p.p2022)}</td><td class="n up">${signedPct(p.growth)}</td></tr>`).join('')}</tbody>
      </table>
      ${sourceLine(SOURCES.census2022, 'Census 2016 for the earlier year')}
    </div>
    <div>
      <h2>Getting older</h2>
      <dl class="facts">
        <div><dt>Median age</dt><dd>${n.medianAge2022}<small>2016: ${n.medianAge2016}</small></dd></div>
        <div><dt>Aged 65 and over</dt><dd>${num(n.aged65plus2022)}<small>${pct(n.aged65plus2022 / n.population2022)} of all · ${signedPct((n.aged65plus2022 - n.aged65plus2016) / n.aged65plus2016)} since 2016</small></dd></div>
        <div><dt>People per km²</dt><dd>${(n.population2022 / n.areaKm2).toFixed(1)}<small>on ${num(n.areaKm2)} km²</small></dd></div>
      </dl>
      ${sourceLine(SOURCES.census2022, 'density derived with the State area from OSi')}
    </div>
  </section>

  <section class="panel">
    <h2>Every census since 1926</h2>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>Census</th><th class="n">Population</th><th class="n">Change</th><th class="n">% change</th></tr></thead>
      <tbody>${CENSUS_SERIES.map(([y, p], i) => {
        const prev = i ? CENSUS_SERIES[i - 1][1] : null;
        return `<tr><td>${y}</td><td class="n">${num(p)}</td><td class="n">${prev ? num(p - prev) : '—'}</td><td class="n ${prev && p < prev ? 'down' : 'up'}">${prev ? signedPct((p - prev) / prev) : '—'}</td></tr>`;
      }).join('')}</tbody>
    </table></div>
    ${sourceLine(SOURCES.censusSeries)}
  </section>`;
}
