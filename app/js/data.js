// Every figure Tally shows, each with its source and reference year.
// Counts are as published; percentages derived here are computed from them.

export const SOURCES = {
  census2022: { name: 'CSO, Census of Population 2022: Summary Results', year: 2022, published: 'May 2023' },
  census2016: { name: 'CSO, Census of Population 2016: Summary Results', year: 2016, published: 'April 2017' },
  censusSeries: { name: 'CSO, Census of Population, historical population series (Table F1001)', year: '1926–2022' },
  lfs: { name: 'CSO Labour Force Survey and Eurostat (une_rt_a), ILO unemployment rate, annual average', year: '2015–2024' },
  hicp: { name: 'Eurostat, HICP annual average rate of change (prc_hicp_aind)', year: '2015–2024' },
  area: { name: 'Ordnance Survey Ireland, total area of the State, 70,273 km²', year: 2022 },
};

/** Population of the State at each census (CSO). */
export const CENSUS_SERIES = [
  [1926, 2971992], [1936, 2968420], [1946, 2955107], [1951, 2960593], [1956, 2898264],
  [1961, 2818341], [1966, 2884002], [1971, 2978248], [1979, 3368217], [1981, 3443405],
  [1986, 3540643], [1991, 3525719], [1996, 3626087], [2002, 3917203], [2006, 4239848],
  [2011, 4588252], [2016, 4761865], [2022, 5149139],
];

/** Usually resident population by county: [county, province, 2016, 2022] (CSO). */
export const COUNTIES = [
  ['Carlow', 'Leinster', 56932, 61968], ['Dublin', 'Leinster', 1347359, 1458154],
  ['Kildare', 'Leinster', 222504, 247774], ['Kilkenny', 'Leinster', 99232, 104160],
  ['Laois', 'Leinster', 84697, 91877], ['Longford', 'Leinster', 40873, 46751],
  ['Louth', 'Leinster', 128884, 139703], ['Meath', 'Leinster', 195044, 220826],
  ['Offaly', 'Leinster', 77961, 83150], ['Westmeath', 'Leinster', 88770, 96221],
  ['Wexford', 'Leinster', 149722, 163919], ['Wicklow', 'Leinster', 142425, 155851],
  ['Clare', 'Munster', 118817, 127938], ['Cork', 'Munster', 542868, 584156],
  ['Kerry', 'Munster', 147707, 156458], ['Limerick', 'Munster', 194899, 209536],
  ['Tipperary', 'Munster', 159553, 167895], ['Waterford', 'Munster', 116176, 127363],
  ['Galway', 'Connacht', 258058, 277737], ['Leitrim', 'Connacht', 32044, 35199],
  ['Mayo', 'Connacht', 130507, 137970], ['Roscommon', 'Connacht', 64544, 70259],
  ['Sligo', 'Connacht', 65535, 70198], ['Cavan', 'Ulster (part of)', 76176, 81704],
  ['Donegal', 'Ulster (part of)', 159192, 167084], ['Monaghan', 'Ulster (part of)', 61386, 65288],
].map(([name, province, p2016, p2022]) => ({
  name, province, p2016, p2022, slug: name.toLowerCase(),
  change: p2022 - p2016, growth: (p2022 - p2016) / p2016,
}));

export const NATIONAL = {
  population2022: 5149139,
  population2016: 4761865,
  areaKm2: 70273,
  households2022: 1841152,
  households2016: 1702289,
  householdSize2022: 2.74,
  householdSize2016: 2.75,
  medianAge2022: 38.8,
  medianAge2016: 37.4,
  aged65plus2022: 776315,
  aged65plus2016: 637567,
  irishSpeakers2022: 1873997,
  dailyIrishOutsideEducation2022: 71968,
  nonIrishCitizens2022: 631785,
  housingStock2022: 2124590,
  vacantDwellings2022: 166752,
};

/** ILO unemployment rate, % of the labour force, annual average. */
export const UNEMPLOYMENT = [
  [2015, 10.0], [2016, 8.4], [2017, 6.7], [2018, 5.8], [2019, 5.0],
  [2020, 5.9], [2021, 6.2], [2022, 4.5], [2023, 4.3], [2024, 4.3],
];

/** HICP inflation, annual average rate of change, %. */
export const INFLATION = [
  [2015, 0.0], [2016, -0.2], [2017, 0.3], [2018, 0.7], [2019, 0.9],
  [2020, -0.5], [2021, 2.4], [2022, 8.1], [2023, 5.2], [2024, 1.3],
];

export const PROVINCES = ['Leinster', 'Munster', 'Connacht', 'Ulster (part of)'];

export function provinceTotals() {
  return PROVINCES.map((p) => {
    const cs = COUNTIES.filter((c) => c.province === p);
    const p2016 = cs.reduce((s, c) => s + c.p2016, 0), p2022 = cs.reduce((s, c) => s + c.p2022, 0);
    return { name: p, p2016, p2022, growth: (p2022 - p2016) / p2016, counties: cs.length };
  });
}
