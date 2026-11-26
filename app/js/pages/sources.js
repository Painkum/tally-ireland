// Sources and methods: where each figure comes from, what was derived, and the data as CSV.

import { SOURCES } from '../data.js';
import { esc } from '../format.js';

export function renderSources() {
  return `
  <header class="page-head">
    <p class="eyebrow">Sources & methods</p>
    <h1>Where the numbers come from</h1>
    <p class="lede">Tally is an independent explorer, not an official statistics body. Counts are copied from the releases below; shares, growth rates and densities are calculated from them.</p>
  </header>
  <section class="panel">
    <table class="data sources">
      <thead><tr><th>Dataset</th><th>Reference period</th><th>Used for</th></tr></thead>
      <tbody>
        ${[
          [SOURCES.census2022, 'Population, counties, households, age, housing, language, citizenship'],
          [SOURCES.census2016, 'The 2016 comparisons'],
          [SOURCES.censusSeries, 'Population at every census since 1926'],
          [SOURCES.lfs, 'Unemployment rate'],
          [SOURCES.hicp, 'Inflation'],
          [SOURCES.area, 'People per km²'],
        ].map(([s, use]) => `<tr><td>${esc(s.name)}</td><td>${esc(s.year)}</td><td>${esc(use)}</td></tr>`).join('')}
      </tbody>
    </table>
  </section>
  <section class="panel two-col prose">
    <div>
      <h2>Methods</h2>
      <ul>
        <li>County figures are usually resident populations on census night (24 April 2016; 3 April 2022).</li>
        <li>Growth is (2022 − 2016) ÷ 2016. Shares divide by the State total.</li>
        <li>Annual rates are calendar-year averages as published, rounded to one decimal.</li>
      </ul>
    </div>
    <div>
      <h2>Take the data</h2>
      <p>Every table on Tally comes from files in this site. Download them as CSV:</p>
      <p class="downloads">
        <button type="button" data-csv="counties">Counties, 2016 and 2022</button>
        <button type="button" data-csv="census">Census series, 1926–2022</button>
        <button type="button" data-csv="economy">Unemployment and inflation</button>
      </p>
    </div>
  </section>`;
}
