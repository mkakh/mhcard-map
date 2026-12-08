import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
const app=await readFile(new URL('../app.js',import.meta.url),'utf8');
const utils=await readFile(new URL('../app-utils.js',import.meta.url),'utf8');
const cards=JSON.parse(await readFile(new URL('../data/locations.json',import.meta.url),'utf8'));
const functions=['distributionPlaces','englishVersionDistributionPlaces','allDistributionPlaces','normalizeDistributionPlaces','toLocationFeatureCollection','placeCoordinateCategory','placeFeatureId','pinClass','isApproximatePlace','displayPlace'].map(name=>{const start=app.indexOf('function '+name+'(');const end=app.indexOf(String.fromCharCode(10)+'}',start);assert.ok(start>=0&&end>start);return app.slice(start,end+2);}).join(String.fromCharCode(10));
function runtime(today){const instant=Date.parse(today+'T03:00:00Z');class ControlledDate extends Date{constructor(...args){super(...(args.length?args:[instant]));}static now(){return instant;}}const c=vm.createContext({Date:ControlledDate,collections:{},selectedId:'',selectedPlaceId:'',hoveredId:''});vm.runInContext(utils+String.fromCharCode(10)+functions,c);return c;}
const cases=[
 ['33-210-a-01','2026-12-09',['place-13eac33410']],
 ['33-210-a-01','2026-12-10',['place-a89bcb9a94']],
 ['33-210-a-01','2027-05-05',['place-a89bcb9a94']],
 ['33-210-a-01','2027-05-06',[]],
 ['36-000-a-01','2026-12-11',['place-tokushima-a-weekday']],
 ['36-000-a-01','2026-12-12',['place-tokushima-a-weekend-park']],
 ['39-212-e-01','2026-12-08',['place-kami-e-kahoku']],
 ['39-212-e-01','2026-12-11',['place-kami-e-kaminka']],
 ['39-212-e-01','2026-12-29',[]],
 ['39-212-e-01','2027-01-05',['place-kami-e-kahoku']],
 ['39-212-e-01','2027-05-05',['place-kami-e-kaminka']],
 ['47-311-a-01','2026-12-17',[]],
 ['47-311-a-01','2026-12-18',['place-onna-a-center-weekday']],
 ['47-311-a-01','2026-12-19',['place-onna-a-center-holiday']],
 ['47-311-a-01','2026-12-21',['place-onna-a-office']],
 ['47-311-a-01','2026-12-28',[]],
 ['47-311-a-01','2027-01-04',['place-onna-a-office']],
 ['47-311-a-01','2027-01-05',['place-onna-a-center-20270105']],
 ['47-311-a-01','2027-01-11',['place-onna-a-center-holiday']],
 ['47-311-a-01','2027-01-12',['place-onna-a-office']],
 ['47-311-a-01','2027-01-21',['place-onna-a-office']],
 ['47-311-a-01','2027-03-22',[]],
 ['47-311-a-01','2027-06-24',['place-onna-a-office']],
 ['47-311-a-01','2028-01-04',[]]
];
for(const[id,today,expected]of cases)test(id+' actual production map outlet on '+today,()=>{const r=runtime(today);const card=cards.find(c=>c.id===id);assert.ok(card);const features=r.toLocationFeatureCollection([card]).features;assert.deepEqual(Array.from(features,f=>f.properties.placeId),expected);for(const f of features){const p=card.distributionPlaces.find(p=>p.id===f.properties.placeId);assert.deepEqual(Array.from(f.geometry.coordinates),[p.lng,p.lat]);assert.equal(f.properties.hours,p.hours);}});
test('explicit date schema and closure precedence',()=>{const r=runtime('2027-01-05'),u=r.MhcardAppUtils;for(const bad of [null,5,'2027-02-30','01-05','2027-1-05'])for(const key of ['closedDates','additionalDates','onlyDates'])assert.ok(u.distributionCalendarErrors({days:'毎日',[key]:[bad]}).length);for(const key of ['closedDates','additionalDates','onlyDates'])assert.ok(u.distributionCalendarErrors({days:'毎日',[key]:['2027-01-05','2027-01-05']}).length);const p={id:'fixture',distributionCalendar:{days:'毎日',excludedWeekdays:[2],additionalDates:['2027-01-05'],closedDates:['2027-01-05']}};assert.equal(u.activeDistributionPlaces([p],'2027-01-05').length,0);delete p.distributionCalendar.closedDates;assert.equal(u.activeDistributionPlaces([p],'2027-01-05').length,1);p.distributionCalendar.onlyDates=[];assert.equal(u.activeDistributionPlaces([p],'2027-01-05').length,0);});
