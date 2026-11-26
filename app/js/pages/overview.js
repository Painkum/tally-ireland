// Home: the headline figures, each linking to its page, plus the long view and the biggest counties.

import { lineChart, barList } from '../charts.js';
import { CENSUS_SERIES, COUNTIES, INFLATION, NATIONAL, SOURCES, UNEMPLOYMENT } from '../data.js';
import { millions, num, pct, signedPct, sourceLine, statCard } from '../format.js';

export function renderOverview() {
  const n = NATIONAL;
  const growth = (n.population2022 - n.population2016) / n.population2016;
  const unemp = UNEMPLOYMENT[UNEMPLOYMENT.length - 1], infl = INFLATION[INFLATION.length - 1];
  const biggest = [...COUNTIES].sort((a, b) => b.p2022 - a.p2022).slice(0, 8);
  return `
  <section class="hero">
    <p class="eyebrow">Independent statistics explorer</p>
    <h1>Ireland, counted.</h1>
    <p class="lede">The State's people, places and prices in plain numbers: every figure dated and sourced, every chart one click from the table behind it.</p>
    <div class="hero-figure"><span>${num(n.population2022)}</span> people lived in Ireland on census night, 3 April 2022: the first count above five million since 1851.</div>
  </section>

  <section class="stats-grid" aria-label="Headline figures">
    ${statCard({ label: 'Population', value: millions(n.population2022), note: `${signedPct(growth)} since 2016`, href: '#/population', source: SOURCES.census2022 })}
    ${statCard({ label: 'Households', value: millions(n.households2022), note: `${n.householdSize2022} people per household`, href: '#/society', source: SOURCES.census2022 })}
    ${statCard({ label: 'Median age', value: `${n.medianAge2022}`, note: `up from ${n.medianAge2016} in 2016`, href: '#/population', source: SOURCES.census2022 })}
    ${statCard({ label: 'Unemployment', value: `${unemp[1]}%`, note: `annual average, ${unemp[0]}`, href: '#/economy', source: { ...SOURCES.lfs, year: unemp[0] }, tone: 'teal' })}
    ${statCard({ label: 'Inflation (HICP)', value: `${infl[1]}%`, note: `down from 8.1% in 2022`, href: '#/economy', source: { ...SOURCES.hicp, year: infl[0] }, tone: 'teal' })}
    ${statCard({ label: 'Irish speakers', value: millions(n.irishSpeakers2022), note: `${pct(n.irishSpeakers2022 / n.population2022, 0)} of all residents can speak it`, href: '#/society', source: SOURCES.census2022, tone: 'gold' })}
  </section>

  <section class="panel two-col">
    <div>
      <h2>A century of censuses</h2>
      <p>The population fell to 2.82 million in 1961, then grew in every census bar one (1991). It has risen by ${pct(n.population2022 / CENSUS_SERIES[5][1] - 1, 0)} since that low point.</p>
      ${lineChart(CENSUS_SERIES.map(([y, p]) => [y, p / 1e6]), { title: 'Population of the State at each census, 1926 to 2022, millions', yFormat: (v) => `${v.toFixed(1)}m`, xTicks: [1926, 1946, 1961, 1981, 2002, 2022], height: 260 })}
      ${sourceLine(SOURCES.censusSeries)}
      <a class="more" href="#/population">Population in detail →</a>
    </div>
    <div>
      <h2>Largest counties</h2>
      <p>Dublin alone holds ${pct(COUNTIES.find((c) => c.name === 'Dublin').p2022 / n.population2022, 0)} of the population.</p>
      ${barList(biggest.map((c) => ({ label: c.name, value: c.p2022, href: `#/county/${c.slug}` })), { format: num })}
      ${sourceLine(SOURCES.census2022)}
      <a class="more" href="#/counties">All 26 counties →</a>
    </div>
  </section>`;
}
