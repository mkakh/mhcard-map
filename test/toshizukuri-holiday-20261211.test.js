import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
const app=await readFile(new URL('../app.js',import.meta.url),'utf8');
const utils=await readFile(new URL('../app-utils.js',import.meta.url),'utf8');
const cards=JSON.parse(await readFile(new URL('../data/locations.json',import.meta.url),'utf8'));
const functions=['distributionPlaces','englishVersionDistributionPlaces','allDistributionPlaces','normalizeDistributionPlaces','toLocationFeatureCollection','placeCoordinateCategory','placeFeatureId','pinClass','isApproximatePlace','displayPlace'].map(name=>{const start=app.indexOf('function '+name+'(');const end=app.indexOf(String.fromCharCode(10)+'}',start);assert.ok(start>=0&&end>start);return app.slice(start,end+2);}).join(String.fromCharCode(10));
function runtime(today){const instant=Date.parse(today+'T03:00:00Z');class ControlledDate extends Date{constructor(...args){super(...(args.length?args:[instant]));}static now(){return instant;}}const c=vm.createContext({Date:ControlledDate,collections:{},selectedId:'',selectedPlaceId:'',hoveredId:''});vm.runInContext(utils+String.fromCharCode(10)+functions,c);return c;}
const cases=[["2026-12-11", ["place-ee4636fa3e"]], ["2026-12-12", ["place-0b75ababfe"]], ["2026-12-18", ["place-ee4636fa3e"]], ["2026-12-19", []], ["2026-12-21", []], ["2027-01-01", []], ["2027-01-11", []], ["2027-01-12", ["place-ee4636fa3e"]], ["2027-01-16", ["place-0b75ababfe"]]];
for(const[today,expected]of cases)test('Toshizukuri actual production map outlets '+today,()=>{const r=runtime(today);const card=cards.find(c=>c.id==='13-010-a-01');const features=r.toLocationFeatureCollection([card]).features;assert.deepEqual(Array.from(features,f=>f.properties.placeId),expected);});
test('Toshizukuri facility coordinates retained and closure applies to both outlets',()=>{const c=cards.find(c=>c.id==='13-010-a-01');assert.equal(c.sourceType,'official_public_body_page');assert.equal(c.distributionPlaces.length,2);for(const p of c.distributionPlaces)assert.equal(p.distributionCalendar.closedDates.length,24);assert.deepEqual(c.distributionPlaces.map(p=>[p.lat,p.lng]),[[35.65466,139.33763],[35.664833,139.36952]]);});
