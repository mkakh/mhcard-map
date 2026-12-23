import { expect, test } from '@playwright/test';

// Actual local production HTML/JSON. Block only optional external map/imagery.
const cases = [
  ['01-516-b-01', '2026-12-14', 'place-toyotomi-town-hall'],
  ['01-516-b-01', '2027-01-11', 'place-toyotomi-yunomori-pokke'],
  ['08-224-a-01', '2026-12-29', 'place-873d43969e'],
  ['27-228-a-01', '2026-12-15', 'place-80d63f2378'],
  ['27-228-a-01', '2027-02-23', 'place-b81db27497'],
  ['13-219-b-01', '2026-12-22', 'place-komae-city-hall'],
  ['40-220-a-01', '2027-01-04', 'place-munakata-treatment-plant'],
  ['19-204-b-01', '2026-12-18', 'place-tsuru-b-roadstation-from-20261218'],
  ['01-516-b-01', '2026-12-31', null, 'place-toyotomi-yunomori-pokke', '配布休止'],
  ['14-201-c-01', '2027-01-01', null, 'place-yokosuka-c-museum-after-renewal', '臨時休館'],
  ['40-221-c-01', '2026-12-30', null]
, ["09-211-a-01", "2026-12-15", null, "audit-20261214-09-211-a-01-regular", "休館"],
  ["09-211-a-01", "2026-12-16", "audit-20261214-09-211-a-01-regular"],
  ["01-631-a-01", "2026-12-29", null, "audit-20261214-01-631-a-01-regular", "休館"],
  ["01-631-a-01", "2026-12-30", "audit-20261214-01-631-a-01-regular"],
  ["23-211-a-01", "2026-12-18", null, "audit-20261214-23-211-a-01-regular", "休館"],
  ["23-211-a-01", "2027-01-03", "audit-20261214-23-211-a-01-regular"],
  ["23-216-a-01", "2026-12-28", null, "audit-20261214-23-216-a-01-regular", "休館"],
  ["23-216-a-01", "2027-01-05", "audit-20261214-23-216-a-01-regular"],
  ["11-221-a-01", "2026-12-21", null, "audit-20261214-11-221-a-01-regular", "休館"],
  ["11-221-a-01", "2026-12-22", "audit-20261214-11-221-a-01-regular"],
  ["18-501-a-01", "2026-12-15", null, "audit-20261214-18-501-a-01-regular", "休館"],
  ["18-501-a-01", "2026-12-16", "audit-20261214-18-501-a-01-regular"],
  ["13-100-s-01", "2027-01-19", null, "audit-20261214-13-100-s-01-regular", "休館"],
  ["13-100-s-01", "2027-01-20", "audit-20261214-13-100-s-01-regular"],
  ["19-204-b-01", "2026-12-31", null, "place-tsuru-b-roadstation-from-20261218", "休業"],
  ["42-000-a-01", "2026-12-29", null, "place-6b6580d197", "参考リンク"],
  ["47-350-a-01", "2027-01-01", null, "place-haebaru-weekday", "参考リンク"],
  ["40-220-a-01", "2026-12-28", "place-munakata-munatabi-lab", "place-munakata-munatabi-lab", "12/28"],
  ["07-461-a-01", "2027-03-16", "place-nishigo-marugoto", "place-nishigo-marugoto", "3/16"],
  ["04-581-b-01", "2026-12-17", null, "audit-20261214-04-581-b-01-regular", "配布開始前"],
  ["04-581-b-01", "2026-12-18", "audit-20261214-04-581-b-01-regular"],
  ["22-304-b-01", "2026-12-17", null, "audit-20261214-22-304-b-01-regular", "配布開始前"],
  ["22-304-b-01", "2026-12-18", "audit-20261214-22-304-b-01-regular"],
  ["14-206-g-01", "2027-01-07", null, "audit-20261214-14-206-g-01-regular", "配布開始前"],
  ["14-206-g-01", "2027-01-08", "audit-20261214-14-206-g-01-regular"],
  ["22-000-a-01", "2026-12-17", null, "audit-20261214-22-000-a-01-regular", "配布開始前"],
  ["22-000-a-01", "2026-12-18", "audit-20261214-22-000-a-01-regular"],
  ["16-201-j-01", "2026-12-17", null, "place-66ee3bb23f", "配布開始前"],
  ["16-201-j-01", "2026-12-18", "place-66ee3bb23f"],
  ["27-217-b-01", "2026-12-17", null, "place-8eace83ddb", "配布開始前"],
  ["27-217-b-01", "2026-12-18", "place-8eace83ddb"]
, ["23-211-a-01", "2027-02-18", "audit-20261214-23-211-a-01-regular", "audit-20261214-23-211-a-01-regular", "2月は4"],
  ["23-211-a-01", "2027-02-19", null, "audit-20261214-23-211-a-01-regular", "2月は4"],
  ["23-211-a-01", "2027-02-25", "audit-20261214-23-211-a-01-regular", "audit-20261214-23-211-a-01-regular", "2月は4"],
  ["23-211-a-01", "2027-02-26", null, "audit-20261214-23-211-a-01-regular", "2月は4"],
  ["23-211-a-01", "2027-12-25", null, "audit-20261214-23-211-a-01-regular", "12/25～1/2"],
  ["23-211-a-01", "2027-12-31", null, "audit-20261214-23-211-a-01-regular", "12/25～1/2"]
];
for (const [id, date, placeId, detailId = placeId, warning] of cases) {
  test(id + ' browser-selected current outlet and map link ' + date, async ({ page }) => {
    await page.clock.install({ time: new Date(date + 'T03:00:00Z') });
    await page.route('**/*', async route => {
      if (new URL(route.request().url()).origin !== 'http://127.0.0.1:4173') await route.abort();
      else await route.continue();
    });
    await page.goto('/');
    await expect.poll(async () => Number(await page.locator('#totalCount').textContent())).toBeGreaterThan(1300);
    const result = await page.evaluate(({ id }) => {
      const card = locations.find(c => c.id === id);
      selectListLocation(id);
      const active = MhcardAppUtils.activeDistributionPlaces(allDistributionPlaces(card));
      const features = toLocationFeatureCollection([card]).features;
      const selected = selectedDistributionPlace(card);
      return { active: active.map(p => p.id), features: features.map(f => f.properties.placeId), selected, startsOn: card.distributionStartsOn };
    }, { id });
    expect(result.features).toEqual(placeId ? [placeId] : []);
    expect(result.active).toEqual(placeId ? [placeId] : []);
    await page.getByRole('button', { name: '詳細', exact: true }).click();
    if (detailId) {
      expect(result.selected.id).toBe(detailId);
      const fixed = { 'place-yokosuka-c-museum-after-renewal': '35.283054,139.65967', 'place-tsuru-b-roadstation-from-20261218': '35.582916,138.93103' };
      const expectedQuery = fixed[detailId] || result.selected.lat + ',' + result.selected.lng;
      const link = page.locator('#detailContent').getByRole('link', { name: 'Google Map', exact: true });
      await expect(link).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(expectedQuery));
      await expect(page.locator('#detailContent')).toContainText(result.selected.name);
    }
    if (warning === '配布開始前') {
      // Current stock status can advance; the fixed pre-launch pin assertion above remains.
      expect(date < result.startsOn).toBe(true);
      expect(date < result.selected.startsOn).toBe(true);
    } else if (warning) await expect(page.locator('#detailContent')).toContainText(warning);
    if (!placeId) expect(result.features).toHaveLength(0);
  });
}
