import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
const app=await readFile('app.js','utf8'),utils=await readFile('app-utils.js','utf8');
const cards=JSON.parse(await readFile(process.env.AUDIT_CANDIDATE || 'data/locations.json','utf8'));
const functions=['distributionPlaces','englishVersionDistributionPlaces','allDistributionPlaces','normalizeDistributionPlaces','toLocationFeatureCollection','placeCoordinateCategory','placeFeatureId','pinClass','isApproximatePlace','displayPlace','currentDistributionStatus'].map(name=>{const start=app.indexOf('function '+name+'('),end=app.indexOf('\n}',start);assert.ok(start>=0&&end>start);return app.slice(start,end+2);}).join('\n');
function runtime(date){const instant=Date.parse(date+'T03:00:00Z');class ControlledDate extends Date{constructor(...args){super(...(args.length?args:[instant]));}static now(){return instant;}}const c=vm.createContext({Date:ControlledDate,collections:{},selectedId:'',selectedPlaceId:'',hoveredId:''});vm.runInContext(utils+'\n'+functions,c);return c;}
const cases=[["11-235-a-01", "2026-12-29", []], ["11-235-a-01", "2027-01-04", ["place-3e1d46744d"]], ["11-235-a-01", "2027-01-05", ["place-3e1d46744d"]], ["11-235-a-01", "2027-01-09", ["fujimi-kirari-holiday-20270105"]], ["11-235-a-01", "2027-01-11", ["fujimi-kirari-holiday-20270105"]], ["15-204-a-01", "2026-12-29", []], ["15-204-a-01", "2027-01-03", []], ["15-204-a-01", "2027-01-04", ["place-aacb317778"]], ["15-204-a-01", "2027-01-05", ["place-3ce9649e0d"]], ["15-204-a-01", "2027-01-11", ["place-3ce9649e0d"]], ["15-204-a-01", "2027-01-12", ["place-aacb317778"]], ["25-202-a-01", "2026-12-29", ["place-hikone-a-service-holiday"]], ["25-202-a-01", "2027-01-01", ["place-hikone-a-guard-2027-new-year"]], ["25-202-a-01", "2027-01-03", ["place-hikone-a-guard-2027-new-year"]], ["25-202-a-01", "2027-01-04", ["place-hikone-a-service-weekday"]], ["25-202-b-01", "2026-12-31", ["hikone-b-nye"]], ["25-202-b-01", "2027-01-01", ["hikone-b-guard-jan1"]], ["25-202-b-01", "2027-01-02", ["hikone-b-jan2-3"]], ["25-202-b-01", "2027-01-04", ["audit-20261214-25-202-b-01-regular"]], ["40-221-c-01", "2026-12-29", ["place-dazaifu-c-temporary-tourist-desk"]], ["40-221-c-01", "2026-12-30", ["place-dazaifu-c-dazaifukan-2026-new-year"]], ["40-221-c-01", "2027-01-01", ["place-dazaifu-c-dazaifukan-2026-new-year"]], ["40-221-c-01", "2027-01-05", ["place-dazaifu-c-dazaifukan-2026-new-year"]], ["40-221-c-01", "2027-01-06", []], ["23-216-b-01", "2026-12-29", []], ["23-216-b-01", "2027-01-04", ["tokoname-b001-tourist"]], ["23-205-a-01", "2026-12-30", []], ["23-205-a-01", "2027-01-04", ["handa-a001-weekday"]], ["40-221-c-01", "2027-01-07", ["place-dazaifu-c-dazaifukan-regular-2027"]], ["40-221-c-01", "2027-05-05", ["place-dazaifu-c-dazaifukan-regular-2027"]], ["40-221-c-01", "2027-05-06", []], ["29-211-a-01", "2027-01-06", []], ["29-211-a-01", "2027-01-07", ["place-29-211-a-01-regular"]], ["23-209-a-01", "2026-12-29", []], ["23-209-a-01", "2027-01-01", []], ["23-209-a-01", "2027-01-03", []], ["23-229-a-01", "2026-12-29", []], ["23-229-a-01", "2027-01-01", []], ["23-229-a-01", "2027-01-03", []], ["23-236-a-01", "2026-12-29", []], ["23-236-a-01", "2027-01-01", []], ["23-236-a-01", "2027-01-03", []]];
for(const [id,date,expected] of cases)test(id+' official date boundary '+date,()=>{const c=cards.find(c=>c.id===id);const fs=runtime(date).toLocationFeatureCollection([c]).features;assert.deepEqual(Array.from(fs,f=>f.properties.placeId),expected);for(const f of fs){const w=c.distributionPlaces.find(w=>w.id===f.properties.placeId);assert.equal(f.properties.hours,w.hours);assert.deepEqual(Array.from(f.geometry.coordinates),[w.lng,w.lat]);}});

test('uncertain holiday card service never renders an active distribution feature',()=>{
 for(const id of ['23-209-a-01','23-229-a-01','23-236-a-01']){
  const c=cards.find(c=>c.id===id);
  for(const date of ['2026-12-29','2027-01-01','2027-01-03']){
   assert.deepEqual(Array.from(runtime(date).toLocationFeatureCollection([c]).features),[]);
   assert.equal(runtime(date).currentDistributionStatus(c),'要確認');
  }
 }
});
test('Tobetsu selected winter feature qualifies its unconfirmed counter hours',()=>{
 const c=cards.find(c=>c.id==='01-303-a-02');
 const fs=runtime('2026-12-29').toLocationFeatureCollection([c]).features;
 assert.equal(fs.length,1);assert.match(fs[0].properties.hours,/窓口時間要確認/);
});
test('new official stock statements are observations, not realtime guarantees',()=>{
 assert.equal(cards.find(c=>c.id==='33-203-a-01').status,'休止中');
 assert.match(cards.find(c=>c.id==='13-100-s101').stock,/12[/]28/);
 assert.match(cards.find(c=>c.id==='29-211-a-01').stock,/残りわずか/);
 assert.equal(cards.find(c=>c.id==='34-212-c-01').distributionStartsOn,'2027-01-12');
});
