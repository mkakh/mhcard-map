import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
const app=await readFile(new URL('../app.js',import.meta.url),'utf8');
const utils=await readFile(new URL('../app-utils.js',import.meta.url),'utf8');
const cards=JSON.parse(await readFile(new URL('../data/locations.json',import.meta.url),'utf8'));
const functions=['distributionPlaces','englishVersionDistributionPlaces','allDistributionPlaces','normalizeDistributionPlaces','toLocationFeatureCollection','placeCoordinateCategory','placeFeatureId','pinClass','isApproximatePlace','displayPlace'].map(name=>{const start=app.indexOf('function '+name+'(');const end=app.indexOf(String.fromCharCode(10)+'}',start);assert.ok(start>=0&&end>start);return app.slice(start,end+2);}).join(String.fromCharCode(10));
function runtime(today){const instant=Date.parse(today+'T03:00:00Z');class ControlledDate extends Date{constructor(...args){super(...(args.length?args:[instant]));}static now(){return instant;}}const c=vm.createContext({Date:ControlledDate,collections:{},selectedId:'',selectedPlaceId:'',hoveredId:''});vm.runInContext(utils+String.fromCharCode(10)+functions,c);return c;}

const launchCases = [
  ['09-201-e-01', '2026-12-18'], ['13-100-s101', '2026-12-26'],
  ['15-204-b-01', '2026-12-18'], ['22-220-b-01', '2026-12-18'],
  ['26-213-a-01', '2026-12-18'], ['27-225-b-01', '2026-12-18'],
  ['29-363-b-01', '2026-12-18'], ['40-230-a-01', '2026-12-18'],
  ['43-443-c-01', '2026-12-18']
];
for (const [id, launchDay] of launchCases) {
  test(id + ' production map hides future outlets and marks an unverified elapsed launch', () => {
    const card = cards.find(c => c.id === id);
    assert.ok(card);
    assert.equal(card.distributionStartsOn, launchDay);
    const upcoming = { ...card, status: '配布開始前' };
    const previousDay = new Date(Date.parse(launchDay) - 86400000).toISOString().slice(0, 10);
    const before = runtime(previousDay);
    // Today’s reviewed status may change; the venue window must still hold.
    assert.equal(before.toLocationFeatureCollection([card]).features.length, 0);
    assert.equal(before.toLocationFeatureCollection([upcoming]).features.length, 0);
    assert.equal(before.pinClass(upcoming, upcoming.distributionPlaces[0]), 'upcoming');
    const features = runtime(launchDay).toLocationFeatureCollection([upcoming]).features;
    assert.ok(features.length);
    for (const feature of features) {
      assert.equal(feature.properties.visualState, 'review');
      assert.equal(feature.properties.status, '要確認');
      const place = card.distributionPlaces.find(p => p.id === feature.properties.placeId);
      assert.deepEqual(Array.from(feature.geometry.coordinates), [place.lng, place.lat]);
      assert.equal(feature.properties.hours, place.hours);
    }
  });
}
test('Sanjo card-counter closing time remains unconfirmed after launch', () => {
  const card = cards.find(c => c.id === '15-204-b-01');
  const features = runtime('2026-12-18').toLocationFeatureCollection([card]).features;
  assert.equal(features.length, 1);
  assert.match(features[0].properties.hours, /受付終了時刻.*要確認/);
  assert.doesNotMatch(features[0].properties.hours, /8:30～16:00/);
});
test('Susono B uses the city’s December 18 seasonal hours and year-end closure', () => {
  const card = cards.find(c => c.id === '22-220-b-01');
  assert.match(card.sourceUrl, /city\.susono\.shizuoka\.jp/);
  const seasonalHours = '【4/1～9/30】8:30～17:00／【10/1～3/31】8:30～16:00';
  for (const day of ['2026-12-18', '2026-12-28', '2027-01-04']) {
    const features = runtime(day).toLocationFeatureCollection([card]).features;
    assert.deepEqual(Array.from(features, f => f.properties.hours), [seasonalHours]);
  }
  for (const day of ['2026-12-29', '2027-01-03']) {
    assert.equal(runtime(day).toLocationFeatureCollection([card]).features.length, 0);
  }
});
for(const [day,expected]of [['2026-12-18',2],['2026-12-19',1],['2026-12-29',0],['2027-01-03',0],['2027-01-04',1],['2027-01-05',1],['2027-01-06',2],['2027-01-11',1]])test('Itoshima separate production map calendars '+day,()=>{const c=cards.find(c=>c.id==='40-230-a-01');const fs=runtime(day).toLocationFeatureCollection([c]).features;assert.equal(fs.length,expected);for(const f of fs)assert.equal(f.properties.hours,c.distributionPlaces.find(p=>p.id===f.properties.placeId).hours);});
test('reviewed dates and stock remain distinct',()=>{assert.equal(cards.find(c=>c.id==='13-100-s101').distributionStartsOn,'2026-12-26');assert.equal(cards.find(c=>c.id==='13-100-s101').issuedOn,'2026/12/18');assert.match(cards.find(c=>c.id==='09-204-a-01').stock,/2026年12月25日/);assert.match(cards.find(c=>c.id==='01-631-a-01').closed,/翌水曜日/);});
