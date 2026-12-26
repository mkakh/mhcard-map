import {expect,test} from '@playwright/test';
const cases=[["11-214-a-01", "2027-01-16", []], ["11-214-a-01", "2027-01-17", ["kasukabe-a001-first"]], ["11-214-a-01", "2027-01-18", ["kasukabe-a001-weekdays"]], ["11-214-a-01", "2027-01-23", []], ["11-214-a-01", "2027-01-24", ["kasukabe-a001-weekend"]], ["11-214-a-01", "2027-01-29", ["kasukabe-a001-weekdays"]], ["11-214-a-01", "2027-01-30", ["kasukabe-a001-weekend"]], ["11-214-a-01", "2027-01-31", []], ["11-214-a-01", "2027-02-01", []], ["23-362-a-01", "2026-12-28", ["audit-20261226-fuso-weekday"]], ["23-362-a-01", "2026-12-29", ["audit-20261226-fuso-holiday"]], ["23-362-a-01", "2027-01-01", ["audit-20261226-fuso-holiday"]], ["23-362-a-01", "2027-01-04", ["audit-20261226-fuso-weekday"]], ["32-202-a-01", "2026-12-29", ["place-32-202-a-01-yearend-a"]], ["32-202-a-01", "2027-01-01", ["place-32-202-a-01-yearend-c"]], ["32-202-a-01", "2027-01-03", ["place-32-202-a-01-yearend-jan03"]], ["32-202-a-01", "2027-01-04", ["place-32-202-a-01-holiday"]]];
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
 if(id==='40-221-c-01'&&date==='2026-12-30')await expect(page.locator('#detailContent').getByRole('link',{name:'Google Map',exact:true})).toHaveCount(0);
});
