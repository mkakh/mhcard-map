import {expect,test} from '@playwright/test';
const cases=[["13-207-a-01", "2026-12-29", ["audit-20261223-akishima-dec-weekday"]], ["13-207-a-01", "2026-12-30", []],["40-221-c-01", "2026-12-23", ["place-dazaifu-c-temporary-tourist-desk"], "33.51913,130.53154"], ["40-221-c-01", "2026-12-30", ["place-dazaifu-c-dazaifukan-2026-new-year"], "33.519882,130.53246"], ["34-212-c-01", "2026-12-25", []], ["34-212-c-01", "2027-01-12", ["place-34-212-c-01-nonta"], "34.433723,132.7024"], ["34-212-c-01", "2027-12-27", ["place-34-212-c-01-yearend"], "34.426651,132.743469"], ["40-381-b-01", "2026-12-23", ["audit-20261223-ashiya-aqua"], "33.89356,130.6564"], ["40-381-b-01", "2027-01-12", ["audit-20261223-ashiya-townhall"], "33.893864,130.66388"], ["21-361-a-01", "2026-12-27", ["audit-20261223-tarui-townhall", "audit-20261223-tarui-tourism"]], ["22-207-a-01", "2026-12-28", ["place-22-207-a-01-weekday"]], ["46-222-a-01", "2027-01-02", []]];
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
 if(id==='40-221-c-01'&&date==='2026-12-30')await expect(page.locator('#detailContent').getByRole('link',{name:'Google Map',exact:true})).toHaveCount(1);
});
