import {expect,test} from '@playwright/test';
const cases=[['2027-01-01',[],null],['2027-01-02',[],null],['2027-01-03',['place-kaizu-tourism-holiday-2027'],'35.21508,136.60066'],['2027-01-04',['place-kaizu-city-hall'],'35.220505,136.63652'],['2027-01-09',['place-kaizu-tourism-holiday-2027'],'35.21508,136.60066'],['2027-01-11',['place-kaizu-tourism-holiday-2027'],'35.21508,136.60066'],['2027-01-12',['place-kaizu-city-hall'],'35.220505,136.63652'],['2028-01-08',[],null]];
for(const[date,expected,coords]of cases)test('Kaizu official changed holiday outlet '+date,async({page})=>{
 await page.clock.install({time:new Date(date+'T03:00:00Z')});
 await page.route('**/*',async route=>new URL(route.request().url()).origin==='http://127.0.0.1:4173'?route.continue():route.abort());
 await page.goto('/');await expect.poll(async()=>Number(await page.locator('#totalCount').textContent())).toBeGreaterThan(1300);
 const actual=await page.evaluate(()=>{const c=locations.find(c=>c.id==='21-221-a-01');selectListLocation(c.id);return{ids:toLocationFeatureCollection([c]).features.map(f=>f.properties.placeId)};});
 expect(actual.ids).toEqual(expected);
 await page.getByRole('button',{name:'詳細',exact:true}).click();
 await expect(page.locator('#detailContent')).toBeVisible();
 if(coords)await expect(page.locator('#detailContent').getByRole('link',{name:'Google Map',exact:true})).toHaveAttribute('href','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(coords));
 if(!coords){await expect(page.locator('#detailContent').getByRole('link',{name:'Google Map',exact:true})).toHaveCount(0);await expect(page.locator('#detailContent').locator('[data-place-select]')).toHaveCount(0);}
 await expect(page.locator('#detailContent').locator('[data-place-select=place-kaizu-sabou-yugakukan]')).toHaveCount(0);
 if(date==='2027-01-03')await expect(page.locator('#detailContent')).toContainText('ベストエフォート推定');
});
