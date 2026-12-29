import {readFile} from 'node:fs/promises';
import {expect,test} from '@playwright/test';
const candidate=process.env.AUDIT_CANDIDATE ? await readFile(process.env.AUDIT_CANDIDATE,'utf8') : null;
const cases=[
 ["07-211-b-01","2027-07-14",["place-07-211-b-01-1"],"place-07-211-b-01-1"],
 ["07-211-b-01","2027-08-11",["place-07-211-b-01-1","place-07-211-b-01-2"],"place-07-211-b-01-1"],
 ["11-208-b-01","2026-12-21",["place-863771db55"],"place-863771db55"],
 ["11-208-b-01","2026-12-29",["place-e93e652d05"],"place-e93e652d05"],
 ["11-442-a-01","2026-12-21",["place-08def5a7a7"],"place-08def5a7a7"],
 ["11-442-a-01","2026-12-28",["place-00f8324e83"],"place-00f8324e83"],
 ["11-442-a-01","2027-01-11",["place-00f8324e83"],"place-00f8324e83"],
 ["33-216-a-01","2026-12-21",["place-e0d088a910"],"place-e0d088a910"],
 ["33-216-a-01","2026-12-29",[],null],
 ["03-205-a-01","2026-12-19",["place-03-205-a-01-holiday"],"place-03-205-a-01-holiday",null,"本庁舎1階"],
 ["01-206-a-01","2027-12-29",[],null,null,"公式再確認"],
 ['01-453-a-01','2026-12-30',['place-6357c1ed25'],'place-6357c1ed25',null,'12/18確認'],
 ['01-453-a-01','2027-01-04',[],null,null,'暫定非表示'],
 ['01-226-a-01','2026-12-28',['place-566b3191fc'],'place-566b3191fc'],
 ['01-226-a-01','2026-12-29',['place-44bda24566'],'place-44bda24566'],
 ['01-226-a-01','2027-01-04',['place-566b3191fc'],'place-566b3191fc'],
 ['01-226-a-01','2027-12-29',[],null,null,'公式再確認'],
 ['41-424-a-01','2026-12-29',['place-41-424-a-01-holiday'],'place-41-424-a-01-holiday',null,'入口・階は要確認'],
 ['27-217-a-01','2026-12-17',['place-8eace83ddb'],'place-8eace83ddb','34.577377,135.555893'],
 ['27-217-a-01','2026-12-18',['place-matsubara-a-cityhall-weekday-from-20261218'],'place-matsubara-a-cityhall-weekday-from-20261218','34.57796,135.5518'],
 ['27-217-a-01','2026-12-19',['place-b003a1b4e8'],'place-b003a1b4e8','34.57796,135.5518'],
 ['27-217-a-01','2026-12-29',[],null,null,'参考リンク'],
 ['20-563-a-01','2026-12-17',[],null,null,'ベストエフォート'],
 ['20-563-a-01','2026-12-18',['place-nozawa-a-launch-20261218'],'place-nozawa-a-launch-20261218','36.959473,138.44815'],
 ['20-563-a-01','2026-12-20',['place-nozawa-a-launch-20261218'],'place-nozawa-a-launch-20261218','36.959473,138.44815'],
 ['20-563-a-01','2026-12-21',['place-b3be2fcb27'],'place-b3be2fcb27','36.959473,138.44815'],
 ['20-563-a-01','2026-12-28',['place-b3be2fcb27'],'place-b3be2fcb27','36.959473,138.44815'],
 ['11-222-d-01','2026-12-17',['audit-20261217-11-222-d-01-regular'],'audit-20261217-11-222-d-01-regular','35.889201,139.785762'],
 ['11-222-d-01','2026-12-31',[],null,null,'参考リンク'],
 ['22-221-b-01','2026-12-17',['primary'],null,null,'休止中'],
 ['25-209-c-01','2026-12-28',[],null,null,'参考リンク'],
 ['02-205-a-01','2026-12-31',['audit-20261217-02-205-a-01-short-1231'],'audit-20261217-02-205-a-01-short-1231',null,'15:00'],
 ['43-206-a-01','2026-12-31',['audit-20261217-43-206-a-01-short-1231'],'audit-20261217-43-206-a-01-short-1231',null,'15:00'],
 ['42-205-a-01','2026-12-28',['audit-20261217-42-205-a-01-short-1228'],'audit-20261217-42-205-a-01-short-1228',null,'12:00'],
 ['42-205-a-01','2026-12-29',[],null,null,'担当日・時間'],
 ['02-442-a-01','2027-01-11',['place-02-442-a-01-2'],'place-02-442-a-01-2',null,'9:00'],
 ['23-425-a-01','2027-01-11',['place-7b679a6d3f'],'place-7b679a6d3f'],
 ['10-208-a-01','2027-01-22',['place-shibukawa-second-city-hall'],'place-shibukawa-second-city-hall',null,'要確認'],
 ['04-214-c-01','2026-12-17',['place-higashimatsushima-naruse-city-office'],'place-higashimatsushima-naruse-city-office'],
 ['04-214-c-01','2026-12-19',['place-higashimatsushima-c-museum-alternate'],'place-higashimatsushima-c-museum-alternate'],
 ['23-227-a-01','2026-12-20',[],null,null,'日曜日は配布なし'],
 ['39-201-a-01','2027-04-03',[],null,null,'4/1以降の休日窓口は未確認'],
 ['01-647-a-01','2026-12-19',['place-01-647-a-01-holiday'],'place-01-647-a-01-holiday','43.244698,143.55396'],
 ['37-207-a-01','2026-12-17',['place-37-207-a-01-weekday','place-37-207-a-01-ouchi'],'place-37-207-a-01-weekday'],
 ['41-201-a-01','2026-12-17',['place-41-201-a-01-weekday'],'place-41-201-a-01-weekday','33.207202,130.25941'],
 ['32-202-a-01','2027-01-01',['place-32-202-a-01-yearend-c'],'place-32-202-a-01-yearend-c',null,'12:00'],
 ['28-301-a-01','2027-01-04',['place-397c71daa0-yearbegin'],'place-397c71daa0-yearbegin'],
 ['40-221-c-01','2027-01-06',[],null,null,'要確認']
];
for(const[id,date,expected,selectedId,coordinate,warning]of cases)test(id+' actual selected detail '+date,async({page})=>{
 await page.clock.install({time:new Date(date+'T03:00:00Z')});
 await page.route('**/*',async route=>{if(new URL(route.request().url()).origin!=='http://127.0.0.1:4173')await route.abort();else if(candidate && new URL(route.request().url()).pathname==='/data/locations.json')await route.fulfill({contentType:'application/json',body:candidate});else await route.continue();});
 await page.goto('/');await expect.poll(async()=>Number(await page.locator('#totalCount').textContent())).toBeGreaterThan(1300);
 const observed=await page.evaluate(id=>{const c=locations.find(c=>c.id===id);selectListLocation(id);return{features:toLocationFeatureCollection([c]).features.map(f=>({id:f.properties.placeId,state:f.properties.visualState})),selected:selectedDistributionPlace(c)};},id);
 expect(observed.features.map(f=>f.id)).toEqual(expected);
 // Read the real fallback on zero-feature days too; never synthesize null.
 expect(observed.selected).toBeTruthy();if(selectedId)expect(observed.selected.id).toBe(selectedId);
 if(id==='22-221-b-01')expect(observed.features[0].state).toBe('stopped-known');
 await page.getByRole('button',{name:'詳細',exact:true}).click();
 if(id==='40-221-c-01'){
  await expect(page.locator('#detailContent')).toContainText('本日は掲載された配布日ではありません');
  await expect(page.locator('#detailContent').getByRole('link',{name:'自治体の公式案内',exact:true})).toHaveAttribute('href','https://www.city.dazaifu.lg.jp/soshiki/22/22649.html');
  await expect(page.locator('#detailContent').getByRole('link',{name:'Google Map',exact:true})).toHaveCount(0);
  return;
 }
 await expect(page.locator('#detailContent')).toContainText(observed.selected.name);
 if(coordinate)await expect(page.locator('#detailContent').getByRole('link',{name:'Google Map',exact:true})).toHaveAttribute('href','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(coordinate));
 if(warning)await expect(page.locator('#detailContent')).toContainText(warning);
});
