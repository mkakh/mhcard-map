import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import "../app-utils.js";
const { activeDistributionPlaces: active, selectPrimaryDistributionPlace: primary, distributionCalendarErrors: errors } = globalThis.MhcardAppUtils;
const cards = JSON.parse(await readFile("data/locations.json", "utf8"));
const hakuba = cards.find((c) => c.id === "20-485-a-01").distributionPlaces;
const haebaru = cards.find((c) => c.id === "47-350-a-01").distributionPlaces;
const ids = (places, date) => active(places, date).map((p) => p.id);

test("new cards start December 18 and choose the ordinary weekday/weekend desk", () => {
  for (const [places, town] of [[hakuba, "hakuba"], [haebaru, "haebaru"]]) {
    assert.deepEqual(ids(places, "2026-12-17"), []);
    assert.deepEqual(ids(places, "2026-12-18"), ["place-" + town + "-weekday"]);
    assert.deepEqual(ids(places, "2026-12-19"), ["place-" + town + "-holiday"]);
    assert.deepEqual(ids(places, "2027-01-11"), ["place-" + town + "-holiday"]);
    assert.deepEqual(ids(places, "2027-01-04"), ["place-" + town + "-weekday"]);
  }
});

test("all six annual year-end days route Hakuba to holiday desk and close Haebaru", () => {
  for (const date of ["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-12-29", "2028-01-03"]) {
    assert.deepEqual(ids(hakuba, date), ["place-hakuba-holiday"], date);
    assert.equal(primary(hakuba, date).id, "place-hakuba-holiday");
    assert.deepEqual(ids(haebaru, date), [], date);
    assert.equal(primary(haebaru, date), null, date);
  }
  assert.deepEqual(ids(hakuba, "2026-12-28"), ["place-hakuba-weekday"]);
  assert.deepEqual(ids(haebaru, "2026-12-28"), ["place-haebaru-weekday"]);
});

test("Haebaru Wednesday public holiday is closed, not a fallback office pin", () => {
  assert.deepEqual(ids(haebaru, "2027-05-05"), []);
  assert.equal(primary(haebaru, "2027-05-05"), null);
  assert.deepEqual(ids(haebaru, "2026-12-23"), ["place-haebaru-weekday"]);
});

test("calendar schema rejects invalid shapes, unknown fields, dates and weekdays", () => {
  for (const value of [null, [], "平日", {}, { days: "未定" }, { days: "平日", typo: [] },
    { days: "平日", excludedWeekdays: [7] }, { days: "平日", excludedWeekdays: ["3"] },
    { days: "平日", excludedWeekdays: [3, 3] }, { days: "平日", closedMonthDays: "12-29" },
    { days: "平日", closedMonthDays: ["02-30"] }, { days: "平日", holidayMonthDays: ["1-01"] },
    { days: "平日", closedMonthDays: ["12-29", "12-29"] }]) {
    assert.ok(errors(value).length, JSON.stringify(value));
    const places = [{ id: "invalid", distributionCalendar: value }];
    assert.deepEqual(active(places, "2026-12-18"), []);
    assert.equal(primary(places, "2026-12-18"), null);
  }
  assert.deepEqual(errors({ days: "平日", closedMonthDays: ["02-29"] }), []);
});

test("rules override display prose, closure wins, bounds still apply, unknown years stay cautious", () => {
  const p = { id: "explicit", days: "unparsed prose", startsOn: "2026-12-18", endsOn: "2027-12-31",
    distributionCalendar: { days: "土日祝日", holidayMonthDays: ["12-29"], closedMonthDays: ["12-29"] } };
  assert.deepEqual(active([p], "2026-12-29"), []);
  assert.deepEqual(active([p], "2027-01-11"), [p]);
  assert.deepEqual(active([p], "2028-01-01"), []);
  assert.deepEqual(ids(hakuba, "2028-01-04"), []);
  assert.equal(primary(hakuba, "2028-01-04"), null);
  assert.deepEqual(active([{ id: "legacy", days: "平日（任意の注記）" }], "2026-12-19").map(p => p.id), ["legacy"]);
});
