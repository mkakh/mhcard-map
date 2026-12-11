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
 ['2026-12-08',['place-minamialps-a-shirane'],['place-minamialps-b-fumotto']],
 ['2026-12-09',[],['place-minamialps-b-fumotto']],
 ['2026-12-28',['place-minamialps-a-shirane'],['place-minamialps-b-fumotto']],
 ['2026-12-29',[],[]],['2027-01-03',[],[]],
 ['2027-01-04',['place-minamialps-a-shirane'],['place-minamialps-b-shirane-temporary']],
 ['2027-01-06',[],[]],['2027-04-28',[],[]],
 ['2027-05-05',['place-minamialps-a-shirane'],['place-minamialps-b-shirane-temporary']],
 ['2027-11-03',['place-minamialps-a-shirane'],['place-minamialps-b-shirane-temporary']]
];
for(const[today,expectedA,expectedB]of cases)test('Minami Alps real map dated outlets '+today,()=>{const r=runtime(today);for(const[id,expected]of [['19-208-a-01',expectedA],['19-208-b-01',expectedB]]){const card=cards.find(c=>c.id===id);const fs=r.toLocationFeatureCollection([card]).features;assert.deepEqual(Array.from(fs,f=>f.properties.placeId),expected);for(const f of fs){const p=card.distributionPlaces.find(p=>p.id===f.properties.placeId);assert.deepEqual(Array.from(f.geometry.coordinates),[p.lng,p.lat]);assert.equal(f.properties.hours,p.hours);}}});
test('confirmed hours and suspension do not imply automatic future reopening',()=>{const yaotsu=cards.find(c=>c.id==='21-505-a-01');assert.match(yaotsu.hours,/10:00～16:00/);assert.equal(yaotsu.distributionPlaces[0].hours,'10:00～16:00');const toyokawa=cards.find(c=>c.id==='23-207-a-01');assert.equal(toyokawa.status,'休止中');assert.match(toyokawa.stock,/予定/);assert.equal(toyokawa.distributionStartsOn,undefined);const m=cards.find(c=>c.id==='22-206-a-01');assert.equal(m.sourceUrl,'https://www.city.mishima.shizuoka.jp/page/39289.html');});
