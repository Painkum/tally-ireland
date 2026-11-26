// Society: households, housing, citizenship and the Irish language, from Census 2022.

import { barList } from '../charts.js';
import { NATIONAL, SOURCES } from '../data.js';
import { num, pct, signedPct, sourceLine } from '../format.js';

export function renderSociety() {
  const n = NATIONAL;
  return `
  <header class="page-head">
    <p class="eyebrow">Society</p>
    <h1>How people live</h1>
    <p class="lede">More households, slightly smaller ones, and one home in thirteen empty on census night.</p>
  </header>
  <section class="stats-grid three">
    <div class="stat static"><span class="stat-label">Households</span><strong class="stat-value">${num(n.households2022)}</strong><span class="stat-note">${signedPct((n.households2022 - n.households2016) / n.households2016)} since 2016 · ${n.householdSize2022} people each</span></div>
    <div class="stat static"><span class="stat-label">Housing stock</span><strong class="stat-value">${num(n.housingStock2022)}</strong><span class="stat-note">dwellings, occupied or not</span></div>
    <div class="stat static gold"><span class="stat-label">Vacant dwellings</span><strong class="stat-value">${num(n.vacantDwellings2022)}</strong><span class="stat-note">${pct(n.vacantDwellings2022 / n.housingStock2022)} of the stock, excluding holiday homes</span></div>
  </section>
  ${sourceLine(SOURCES.census2022)}
  <section class="panel two-col">
    <div>
      <h2>The Irish language</h2>
      ${barList([
        { label: 'Can speak Irish', value: n.irishSpeakers2022 },
        { label: 'Speak it daily, outside school', value: n.dailyIrishOutsideEducation2022 },
      ], { format: num })}
      <p>${num(n.irishSpeakers2022)} people aged 3 and over (${pct(n.irishSpeakers2022 / n.population2022, 0)} of the total population) said they could speak Irish, but only about one in ${Math.round(n.irishSpeakers2022 / n.dailyIrishOutsideEducation2022)} of them uses it every day outside education.</p>
      ${sourceLine(SOURCES.census2022)}
    </div>
    <div>
      <h2>Citizenship</h2>
      ${barList([
        { label: 'Irish citizens (incl. dual)', value: n.population2022 - n.nonIrishCitizens2022 },
        { label: 'Non-Irish citizens', value: n.nonIrishCitizens2022 },
      ], { format: num })}
      <p>${num(n.nonIrishCitizens2022)} residents (${pct(n.nonIrishCitizens2022 / n.population2022, 0)}) held only a non-Irish citizenship in 2022.</p>
      ${sourceLine(SOURCES.census2022, 'Irish citizens derived as the total less non-Irish citizens; includes not stated')}
    </div>
  </section>`;
}
