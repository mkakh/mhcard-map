import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const utils = await readFile(new URL("../app-utils.js", import.meta.url), "utf8");
const cards = JSON.parse(await readFile(new URL("../data/locations.json", import.meta.url), "utf8"));

// Execute actual production functions without booting the unrelated DOM/map UI.
const functions = [
  "distributionPlaces", "englishVersionDistributionPlaces", "allDistributionPlaces",
  "normalizeDistributionPlaces", "toLocationFeatureCollection", "placeCoordinateCategory",
  "placeFeatureId", "pinClass", "isApproximatePlace", "displayPlace"
].map((name) => {
  const start = app.indexOf("function " + name + "(");
  const end = app.indexOf("\n}", start);
  assert.ok(start >= 0 && end > start, name + " must remain inspectable");
  return app.slice(start, end + 2);
}).join("\n");

function runtime(today) {
  const instant = Date.parse(today + "T03:00:00Z"); // Noon in Japan.
  class ControlledDate extends Date {
    constructor(...args) { super(...(args.length ? args : [instant])); }
    static now() { return instant; }
  }
  const context = vm.createContext({ Date: ControlledDate, collections: {}, selectedId: "", selectedPlaceId: "", hoveredId: "" });
  vm.runInContext(utils + "\n" + functions, context);
  assert.equal(context.MhcardAppUtils.calendarDateInJapan(), today);
  return context;
}

const cases = [
  ["2026-12-18", "weekday", "weekday"],
  ["2026-12-29", "holiday", null],
  ["2027-05-05", "holiday", null], // Wednesday public holiday: Haebaru is closed.
  ["2028-01-04", null, null] // No guessed desk for unpublished future holidays.
];

for (const [town, cardId, expectedIndex] of [["hakuba", "20-485-a-01", 1], ["haebaru", "47-350-a-01", 2]]) {
  for (const language of ["Japanese", "English"]) {
    for (const row of cases) {
      const [today] = row;
      test(language + " " + town + " actual normalization and map pins on " + today, () => {
        const context = runtime(today);
        const card = structuredClone(cards.find((item) => item.id === cardId));
        const sourcePlaces = card.distributionPlaces;
        if (language === "English") {
          // Synthetic fixture, not a claim that these cards have English editions.
          card.englishVersionDistributionPlaces = sourcePlaces;
          card.distributionPlaces = [];
          delete card.lat;
          delete card.lng;
          card.place = "English-path fixture";
        }
        const normalized = language === "Japanese"
          ? context.distributionPlaces(card)
          : context.englishVersionDistributionPlaces(card);
        assert.equal(normalized.length, sourcePlaces.length);
        for (let index = 0; index < sourcePlaces.length; index++) {
          assert.strictEqual(normalized[index].distributionCalendar, sourcePlaces[index].distributionCalendar);
        }
        const expected = row[expectedIndex] ? ["place-" + town + "-" + row[expectedIndex]] : [];
        const all = context.allDistributionPlaces(card);
        assert.equal(all.length, sourcePlaces.length);
        assert.deepEqual(Array.from(context.MhcardAppUtils.activeDistributionPlaces(all), (place) => place.id), expected);
        const geojson = context.toLocationFeatureCollection([card]);
        assert.equal(geojson.type, "FeatureCollection");
        assert.deepEqual(Array.from(geojson.features, (feature) => feature.properties.placeId), expected);
      });
    }
  }
}

test("normalization preserves opt-in values without inferring rules from prose", () => {
  const context = runtime("2026-12-18");
  for (const calendar of [undefined, null, { days: "invalid" }]) {
    const place = { id: "fixture", name: "Fixture", lat: 35, lng: 139, days: "unparsed prose" };
    if (calendar !== undefined) place.distributionCalendar = calendar;
    const card = { distributionPlaces: [place], englishVersionDistributionPlaces: [place] };
    for (const normalized of context.allDistributionPlaces(card)) {
      assert.strictEqual(normalized.distributionCalendar, calendar);
    }
    const expected = calendar === undefined ? ["fixture", "fixture"] : [];
    assert.deepEqual(Array.from(context.toLocationFeatureCollection([card]).features, (feature) => feature.properties.placeId), expected);
  }
});

for (const language of ['Japanese', 'English']) {
  for (const [today, expected] of [['2026-12-17', []], ['2026-12-18', ['bounded']], ['2027-01-04', ['bounded']], ['2027-01-05', []]]) {
    test(language + ' actual map respects inclusive bounds on ' + today, () => {
      const context = runtime(today);
      const place = { id: 'bounded', name: 'Fixture', lat: 35, lng: 139,
        startsOn: '2026-12-18', endsOn: '2027-01-04', distributionCalendar: { days: '平日' } };
      const card = { id: 'fixture', place: 'Fixture', distributionPlaces: [], englishVersionDistributionPlaces: [] };
      card[language === 'Japanese' ? 'distributionPlaces' : 'englishVersionDistributionPlaces'] = [place];
      const normalized = context.allDistributionPlaces(card)[0];
      assert.equal(normalized.startsOn, place.startsOn);
      assert.equal(normalized.endsOn, place.endsOn);
      assert.deepEqual(Array.from(context.toLocationFeatureCollection([card]).features, f => f.properties.placeId), expected);
    });
  }
}
