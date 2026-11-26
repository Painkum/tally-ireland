// Economy: unemployment and inflation over ten years, switched by tab, with what they mean.

import { columnChart, lineChart } from '../charts.js';
import { INFLATION, SOURCES, UNEMPLOYMENT } from '../data.js';
import { sourceLine } from '../format.js';

export function renderEconomy(params) {
  const metric = params.get('metric') === 'inflation' ? 'inflation' : 'unemployment';
  const series = metric === 'inflation' ? INFLATION : UNEMPLOYMENT;
  const last = series[series.length - 1];
  const peak = series.reduce((m, p) => (p[1] > m[1] ? p : m));
  const chart = metric === 'inflation'
    ? columnChart(series.map(([y, v]) => [String(y), v]), { title: 'HICP inflation, annual average %', yFormat: (v) => `${v.toFixed(1)}%` })
    : lineChart(series, { title: 'Unemployment rate, annual average %', yFormat: (v) => `${v.toFixed(1)}%`, zeroBased: true });
  return `
  <header class="page-head">
    <p class="eyebrow">Economy</p>
    <h1>Jobs and prices</h1>
    <p class="lede">Unemployment is near its lowest on record, and inflation has fallen back from the 2022 spike.</p>
  </header>
  <section class="panel">
    <div class="panel-head">
      <h2>${metric === 'inflation' ? 'Inflation (HICP), 2015–2024' : 'Unemployment rate, 2015–2024'}</h2>
      <div class="toggle" role="tablist" aria-label="Indicator">
        <a role="tab" aria-selected="${metric === 'unemployment'}" href="#/economy?metric=unemployment">Unemployment</a>
        <a role="tab" aria-selected="${metric === 'inflation'}" href="#/economy?metric=inflation">Inflation</a>
      </div>
    </div>
    <div class="callouts">
      <div><span>${last[0]}</span><strong>${last[1]}%</strong></div>
      <div><span>Peak in this period</span><strong>${peak[1]}% <small>(${peak[0]})</small></strong></div>
    </div>
    ${chart}
    ${sourceLine(metric === 'inflation' ? SOURCES.hicp : SOURCES.lfs)}
  </section>
  <section class="panel two-col prose">
    <div>
      <h2>Reading the unemployment rate</h2>
      <p>The rate counts people aged 15–74 without work who are available and looking, as a share of everyone working or looking (the ILO definition). It peaked above 15% in 2012 and has stayed between 4% and 5% since 2022.</p>
    </div>
    <div>
      <h2>Why GDP is not on this page</h2>
      <p>Ireland's GDP is swollen and swung by the accounts of multinational firms, so year-to-year moves say little about living standards. The CSO publishes modified gross national income (GNI*) for that purpose; Tally will add it once it carries a verified series.</p>
    </div>
  </section>`;
}
