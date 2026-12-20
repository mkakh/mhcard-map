import {expect,test} from '@playwright/test';
const cases=[
 ['20-563-a-01','2026-12-28',['place-b3be2fcb27'],'36.959473,138.44815'],
 ['20-563-a-01','2026-12-29',['place-b3be2fcb27'],'36.959473,138.44815'],
 ['20-563-a-01','2026-12-30',[]],
 ['20-563-a-01','2027-01-02',['place-b3be2fcb27'],'36.959473,138.44815'],
 ['01-303-a-02','2026-12-23',[]],
 ['01-303-a-02','2026-12-30',[]],
 ['01-303-a-02','2027-01-03',[]],
 ['01-303-a-02','2027-01-04',['audit-20261220-tobetsu-winter']],
 ['40-221-c-01','2026-12-22',['place-dazaifu-c-temporary-tourist-desk']],
 ['40-221-c-01','2026-12-23',[]],
 ['13-208-a-01','2026-12-20',[]],
 ['13-208-a-01','2026-12-21',['audit-20261220-chofu-weekday'],'35.6505,139.54068'],
 ['07-521-a-01','2026-12-20',['audit-20261220-miharu-hanakago'],'37.441557,140.488683'],
 ['07-521-a-01','2026-12-21',['audit-20261220-miharu-tenjin'],'37.443214,140.49126'],
 ['13-307-a-01','2026-12-22',[]],
 ['13-307-a-01','2026-12-26',['audit-20261220-hinohara-kazuma'],'35.724236,139.05408'],
 ['21-203-a-01','2027-01-01',['audit-20261220-takayama-cityhall']],
 ['23-209-a-01','2027-01-01',['hekinan-a001-cityhall-duty']],
 ['28-228-a-01','2026-12-23',['audit-20261220-kato-cityhall-wed'],'34.91862,134.97337']
];
for(const[id,date,expected,coords]of cases)test(id+' reviewed outlet boundary '+date,async({page})=>{
 await page.clock.install({time:new Date(date+'T03:00:00Z')});
 await page.route('**/*',async route=>new URL(route.request().url()).origin==='http://127.0.0.1:4173'?route.continue():route.abort());
 await page.goto('/');await expect.poll(async()=>Number(await page.locator('#totalCount').textContent())).toBeGreaterThan(1300);
 const actual=await page.evaluate(id=>{const c=locations.find(c=>c.id===id);selectListLocation(id);return{features:toLocationFeatureCollection([c]).features.map(f=>f.properties.placeId),selected:selectedDistributionPlace(c)};},id);
 expect(actual.features).toEqual(expected);
 await page.getByRole('button',{name:'詳細',exact:true}).click();
 // Inspect actual selected fallback even when zero pins; it is a reference, not distribution proof.
 await expect(page.locator('#detailContent')).toBeVisible();
 if(coords){expect(actual.selected).toBeTruthy();await expect(page.locator('#detailContent').getByRole('link',{name:'Google Map',exact:true})).toHaveAttribute('href','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(coords));}
 if(id==='40-221-c-01'&&date==='2026-12-23')await expect(page.locator('#detailContent').getByRole('link',{name:'Google Map',exact:true})).toHaveCount(0);
});
