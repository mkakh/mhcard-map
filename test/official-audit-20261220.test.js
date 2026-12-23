import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const app = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const utils = await readFile(new URL('../app-utils.js', import.meta.url), 'utf8');
const cards = JSON.parse(await readFile(new URL('../data/locations.json', import.meta.url), 'utf8'));
const functions = [
  'displayPlace', 'distributionPlaces', 'englishVersionDistributionPlaces',
  'allDistributionPlaces', 'normalizeDistributionPlaces', 'toLocationFeatureCollection',
  'placeCoordinateCategory', 'placeFeatureId', 'pinClass', 'isApproximatePlace'
].map(name => {
  const start = app.indexOf('function ' + name + '(');
  const end = app.indexOf('\n}', start);
  assert.ok(start >= 0 && end > start, name);
  return app.slice(start, end + 2);
}).join('\n');
const runtime = vm.createContext({ collections: {}, selectedId: '', selectedPlaceId: '', hoveredId: '' });
let instant;
runtime.Date = class extends Date {
  constructor(...args) { super(...(args.length ? args : [instant])); }
  static now() { return instant; }
};
vm.runInContext(utils + '\n' + functions, runtime);

// Reused and approved facility representative points, in GeoJSON [lng, lat]
// order. Do not derive expected values from the catalogue under test.
const miharuTenjin = [140.49126, 37.443214];
const hinoharaMuseum = [139.130037, 35.743468];
const takayamaCityHall = [137.251968, 36.146042];
const hekinanCityHall = [136.993484, 34.884842];
const chofuCityHall = [139.54068, 35.6505];
const tobetsuStation = [141.4484, 43.177124];
const nozawaStation = [138.44815, 36.959473];
const dazaifuStation = [130.53154, 33.51913];
const venues = {
  'audit-20261220-miharu-hanakago': [[140.488683, 37.441557], '10:00～17:00'],
  'audit-20261220-miharu-tenjin': [miharuTenjin, '9:00～17:00'],
  'audit-20261220-hinohara-kazuma': [[139.05408, 35.724236], '10:00～18:00'],
  'audit-20261220-hinohara-museum': [hinoharaMuseum, '12～3月 10:00～16:00'],
  'audit-20261220-hinohara-museum-summer': [hinoharaMuseum, '4～11月 9:30～17:00'],
  'audit-20261220-takayama-cityhall': [takayamaCityHall, '8:30～17:15'],
  'audit-20261220-takayama-nakabashi': [[137.25874, 36.13999], '9:00～18:00'],
  'place-481f5fbb07': [hekinanCityHall, '9:00～16:00'],
  'place-febc0cd49b': [[136.9818, 34.873394], '10:00～17:00'],
  'hekinan-a001-cityhall-duty': [hekinanCityHall, /受付時刻.*要確認/],
  'audit-20261220-hekinan-ohama': [[136.9817, 34.873844], '9:00～21:00'],
  'audit-20261220-kato-tourism': [[134.93549, 34.924034], /8:30～9:00.*要確認/],
  'audit-20261220-kato-cityhall-wed': [[134.97337, 34.91862], '8:30～17:15'],
  'audit-20261220-chofu-weekday': [chofuCityHall, '9:00～17:00'],
  'audit-20261220-tobetsu-winter': [tobetsuStation, '10:00～16:00'],
  'audit-20261220-tobetsu-summer': [tobetsuStation, '9:00～17:00'],
  'place-nozawa-a-launch-20261218': [nozawaStation, '9:00～17:00'],
  'place-b3be2fcb27': [nozawaStation, '9:00～17:00'],
  'place-dazaifu-c-temporary-tourist-desk': [dazaifuStation, '9:00～17:00']
};

const cases = [
  ['Miharu', '07-521-a-01', miharuTenjin, {
    '2026-12-20': ['audit-20261220-miharu-hanakago'],
    '2026-12-21': ['audit-20261220-miharu-tenjin'],
    '2026-12-22': ['audit-20261220-miharu-hanakago'],
    '2026-12-28': ['audit-20261220-miharu-tenjin'], // Ordinary Monday rule; specific year-end handling remains unconfirmed.
    '2027-01-05': ['audit-20261220-miharu-hanakago'],
    '2027-01-06': ['audit-20261220-miharu-hanakago']
  }],
  ['Hinohara', '13-307-a-01', hinoharaMuseum, {
    '2026-12-21': ['audit-20261220-hinohara-museum'],
    '2026-12-22': [], // Equipment inspection at Kazuma; no museum fallback.
    '2026-12-26': ['audit-20261220-hinohara-kazuma'],
    '2026-12-27': ['audit-20261220-hinohara-museum'],
    '2026-12-28': [],
    '2027-01-01': ['audit-20261220-hinohara-kazuma'], // Year-end card dates unconfirmed; ordinary schedule is not a stock guarantee.
    '2027-01-04': ['audit-20261220-hinohara-museum'],
    '2027-01-11': ['audit-20261220-hinohara-kazuma'],
    '2027-01-12': [],
    '2027-03-28': ['audit-20261220-hinohara-museum'],
    '2027-04-04': ['audit-20261220-hinohara-museum-summer']
  }],
  ['Takayama', '21-203-a-01', takayamaCityHall, {
    '2026-12-27': ['audit-20261220-takayama-cityhall', 'audit-20261220-takayama-nakabashi'],
    '2026-12-30': ['audit-20261220-takayama-cityhall', 'audit-20261220-takayama-nakabashi'],
    '2026-12-31': ['audit-20261220-takayama-cityhall'], // Only Nakabashi has proven closure; City Hall year-end handling remains unconfirmed.
    '2027-01-03': ['audit-20261220-takayama-cityhall'],
    '2027-01-04': ['audit-20261220-takayama-cityhall', 'audit-20261220-takayama-nakabashi'],
    '2027-01-06': ['audit-20261220-takayama-cityhall', 'audit-20261220-takayama-nakabashi']
  }],
  ['Hekinan', '23-209-a-01', hekinanCityHall, {
    '2026-12-20': ['place-febc0cd49b', 'hekinan-a001-cityhall-duty', 'audit-20261220-hekinan-ohama'],
    '2026-12-21': ['place-481f5fbb07', 'hekinan-a001-cityhall-duty', 'audit-20261220-hekinan-ohama'],
    '2026-12-29': ['hekinan-a001-cityhall-duty'], // Only the explicitly time-unconfirmed desk remains.
    '2027-01-03': ['hekinan-a001-cityhall-duty'],
    '2027-01-04': ['place-481f5fbb07', 'hekinan-a001-cityhall-duty', 'audit-20261220-hekinan-ohama'],
    '2027-01-05': ['place-481f5fbb07', 'place-febc0cd49b', 'hekinan-a001-cityhall-duty', 'audit-20261220-hekinan-ohama']
  }],
  ['Kato', '28-228-a-01', [134.935516, 34.923813], {
    '2026-12-22': ['audit-20261220-kato-tourism'],
    '2026-12-23': ['audit-20261220-kato-cityhall-wed'],
    '2026-12-24': ['audit-20261220-kato-tourism'],
    '2026-12-30': ['audit-20261220-kato-cityhall-wed'], // Do not invent exact year-end blackout dates.
    '2027-02-10': ['audit-20261220-kato-cityhall-wed']
  }],
  ['Chofu', '13-208-a-01', chofuCityHall, {
    '2026-12-25': ['audit-20261220-chofu-weekday'],
    '2026-12-26': [], // Relocated underground weekend counter has no confirmed pin.
    '2027-01-11': [],
    '2027-01-12': ['audit-20261220-chofu-weekday']
  }],
  ['Tobetsu A002', '01-303-a-02', tobetsuStation, {
    '2026-12-22': ['audit-20261220-tobetsu-winter'],
    '2026-12-23': [],
    '2026-12-29': ['audit-20261220-tobetsu-winter'],
    '2026-12-30': [],
    '2027-01-03': [],
    '2027-01-04': ['audit-20261220-tobetsu-winter'],
    '2027-02-28': ['audit-20261220-tobetsu-winter'],
    '2027-03-01': ['audit-20261220-tobetsu-summer'],
    '2027-03-03': ['audit-20261220-tobetsu-summer']
  }],
  ['Nozawa', '20-563-a-01', nozawaStation, {
    '2026-12-17': [],
    '2026-12-18': ['place-nozawa-a-launch-20261218'],
    '2026-12-20': ['place-nozawa-a-launch-20261218'],
    '2026-12-21': ['place-b3be2fcb27'],
    '2026-12-28': ['place-b3be2fcb27'],
    '2026-12-29': ['place-b3be2fcb27'],
    '2026-12-30': [],
    '2027-01-01': [],
    '2027-01-02': ['place-b3be2fcb27'],
    '2027-01-20': []
  }],
  ['Dazaifu C', '40-221-c-01', dazaifuStation, {
    '2026-09-30': [],
    '2026-10-01': ['place-dazaifu-c-temporary-tourist-desk'],
    '2026-12-22': ['place-dazaifu-c-temporary-tourist-desk'],
    '2026-12-30': [] // Dec 21 official extension ends Dec 29; no verified successor.
  }]
];

for (const [label, id, topCoordinates, dates] of cases) {
  test(label + ' retains its card ID and representative coordinates', () => {
    const matches = cards.filter(card => card.id === id);
    assert.equal(matches.length, 1);
    assert.deepEqual([matches[0].lng, matches[0].lat], topCoordinates);
  });
  for (const [day, expected] of Object.entries(dates)) {
    test(label + ' official map on ' + day, () => {
      const card = cards.find(c => c.id === id);
      assert.ok(card);
      instant = Date.parse(day + 'T03:00:00Z'); // Noon in Japan.
      const features = runtime.toLocationFeatureCollection([card]).features;
      assert.deepEqual(Array.from(features, f => f.properties.placeId).sort(), [...expected].sort());
      for (const feature of features) {
        const { cardId, placeId, hours } = feature.properties;
        const [coordinates, expectedHours] = venues[placeId];
        assert.equal(cardId, id);
        assert.deepEqual(Array.from(feature.geometry.coordinates), coordinates);
        if (expectedHours instanceof RegExp) assert.match(hours, expectedHours);
        else assert.equal(hours, expectedHours);
      }
    });
  }
}

test('Tobetsu retains the original collection aliases without changing its A002 identity', () => {
  const card = cards.find(c => c.id === '01-303-a-02');
  assert.deepEqual([...card.legacyIds].sort(), ['01-303-a-01', '01-当別町-041'].sort());
});

// Unconfirmed exact dates must remain explicit, not fabricated as proven closure.
for (const id of ['07-521-a-01','13-307-a-01','21-203-a-01','28-228-a-01']) test(id+' discloses uncertain year-end dates',()=>{const card=cards.find(c=>c.id===id);assert.match(card.closed+' '+card.distributionPlaces.map(p=>p.availabilityNote).join(' '),/要確認|未確認/);});
