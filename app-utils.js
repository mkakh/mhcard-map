(() => {
  function calendarDateInJapan(date = new Date()) {
    const value = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(value.valueOf())) throw new TypeError("Invalid date");
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(value);
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
  }

  // Cabinet Office holidays: https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html
  const holidayDates = new Set([
    "2026-11-03", "2026-11-23", "2027-01-01", "2027-01-11",
    "2027-02-11", "2027-02-23", "2027-03-21", "2027-03-22",
    "2027-04-29", "2027-05-03", "2027-05-04", "2027-05-05",
    "2027-07-19", "2027-08-11", "2027-09-20", "2027-09-23",
    "2027-10-11", "2027-11-03", "2027-11-23"
  ]);

  function matchesDistributionDay(days, today) {
    if (days !== "平日" && days !== "土日祝日" && days !== "土日") return true;
    const weekday = new Date(today + "T00:00:00Z").getUTCDay();
    if (days === "土日") return weekday === 0 || weekday === 6;
    if (!today.startsWith("2026-") && !today.startsWith("2027-")) {
      if (weekday === 0 || weekday === 6) return days === "土日祝日";
      return false; // Unpublished future holidays: no guessed current desk pin.
    }
    const holiday = weekday === 0 || weekday === 6 || holidayDates.has(today);
    return days === "土日祝日" ? holiday : !holiday;
  }

  // Opt-in structured rules; never infer a calendar from display prose.
  function distributionCalendarErrors(calendar) {
    if (!calendar || typeof calendar !== "object" || Array.isArray(calendar)) return ["must be an object"];
    const errors = [];
    const fields = ["days", "excludedWeekdays", "closedMonthDays", "holidayMonthDays", "closedDates", "additionalDates", "onlyDates"];
    if (Object.keys(calendar).some((key) => !fields.includes(key))) errors.push("unknown field");
    if (!["平日", "土日祝日", "土日", "毎日"].includes(calendar.days)) errors.push("days must be 平日, 土日祝日, 土日 or 毎日");
    for (const field of fields.slice(1)) {
      const values = calendar[field];
      if (values === undefined) continue;
      if (!Array.isArray(values)) { errors.push(field + " must be an array"); continue; }
      if (new Set(values).size !== values.length) errors.push(field + " must not contain duplicates");
      for (const value of values) {
        if (field === "excludedWeekdays" ? !Number.isInteger(value) || value < 0 || value > 6
          : field.endsWith("Dates") ? !isIsoDate(value)
          : typeof value !== "string" || !/^[0-9]{2}-[0-9]{2}$/.test(value) || !isIsoDate("2000-" + value)) {
          errors.push(field + " contains an invalid value");
        }
      }
    }
    return errors;
  }

  function matchesDistributionCalendar(place, today) {
    const calendar = place?.distributionCalendar;
    if (calendar === undefined) return matchesDistributionDay(place?.days, today);
    if (distributionCalendarErrors(calendar).length) return false;
    const monthDay = today.slice(5);
    const weekday = new Date(today + "T00:00:00Z").getUTCDay();
    // Closures win over explicit openings; allowlists do not invent future dates.
    if (calendar.closedDates?.includes(today) || calendar.closedMonthDays?.includes(monthDay)) return false;
    if (calendar.onlyDates && !calendar.onlyDates.includes(today)) return false;
    if (calendar.additionalDates?.includes(today)) return true;
    if (calendar.excludedWeekdays?.includes(weekday)) return false;
    if (calendar.holidayMonthDays?.includes(monthDay)) return calendar.days === "土日祝日";
    return matchesDistributionDay(calendar.days, today);
  }

  function activeDistributionPlaces(places, today = calendarDateInJapan()) {
    if (!Array.isArray(places) || !isIsoDate(today)) return Array.isArray(places) ? places : [];
    return places.filter((place) => {
      const startsOn = normalizedBound(place?.startsOn);
      const endsOn = normalizedBound(place?.endsOn);
      return (!startsOn || startsOn <= today) && (!endsOn || today <= endsOn)
        && matchesDistributionCalendar(place, today);
    });
  }

  function selectPrimaryDistributionPlace(places, today = calendarDateInJapan()) {
    if (!Array.isArray(places) || places.length === 0) return null;
    if (!isIsoDate(today)) return places[0];

    const eligible = activeDistributionPlaces(places, today);
    const active = eligible[0];
    if (active) return active;
    if (places.some((place) => {
      const startsOn = normalizedBound(place?.startsOn);
      const endsOn = normalizedBound(place?.endsOn);
      return (place?.distributionCalendar !== undefined || place?.days === "平日" || place?.days === "土日祝日" || place?.days === "土日")
        && (!startsOn || startsOn <= today) && (!endsOn || today <= endsOn);
    })) return null;

    const upcoming = places.reduce((current, place) => {
      const startsOn = normalizedBound(place?.startsOn);
      if (!startsOn || startsOn <= today) return current;
      if (!current || startsOn < current.startsOn) return { place, startsOn };
      return current;
    }, null);
    if (upcoming) return upcoming.place;

    const expired = places.reduce((current, place) => {
      const endsOn = normalizedBound(place?.endsOn);
      if (!endsOn || endsOn >= today) return current;
      if (!current || endsOn > current.endsOn) return { place, endsOn };
      return current;
    }, null);
    return expired?.place ?? places[0];
  }

  function currentDistributionStatus(location, today = calendarDateInJapan()) {
    if (location?.status === "配布開始前" && location.distributionStartsOn
      && location.distributionStartsOn <= today) return "要確認";
    if (location?.status !== "配布中" || !location.distributionPlaces?.length) return location?.status;
    const places = location.distributionPlaces;
    if (places.every((place) => Boolean(place.endsOn))
      && activeDistributionPlaces(places, today).length === 0) return "要確認";
    return location.status;
  }

  function normalizedBound(value) {
    const text = String(value ?? "");
    return isIsoDate(text) ? text : "";
  }

  function isIsoDate(value) {
    const match = String(value ?? "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return false;
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return date.getUTCFullYear() === Number(match[1])
      && date.getUTCMonth() === Number(match[2]) - 1
      && date.getUTCDate() === Number(match[3]);
  }

  function placeCoordinateCategory(location, place) {
    if (location?.status === "休止中" && place?.address) return "stopped-known";
    if (location?.status === "休止中" && !place?.address) return "stopped-unknown";
    if (place?.geocodeError) return "geocode-failed";
    if (place?.coordinateAccuracy !== "address") return "approximate";
    return "address";
  }

  globalThis.MhcardAppUtils = Object.freeze({
    calendarDateInJapan,
    currentDistributionStatus,
    distributionCalendarErrors,
    activeDistributionPlaces,
    selectPrimaryDistributionPlace,
    placeCoordinateCategory
  });
})();
