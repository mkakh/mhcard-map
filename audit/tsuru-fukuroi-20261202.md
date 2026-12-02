# 都留 C001・袋井 A001 追加監査（2026-12-02）

## Scope and evidence

- Exact base: 5dd5ce33a75098d222aefa3ded4842c193965962 (audit/calendar-20261202); isolated worktree /tmp/mhcard-tsurufukuroi-20261202.
- Exact pre-mutation snapshot SHA-256: 69151bb2a306061295a36c53eddf978c40ef1e2b942aa696b18d4cf16150d70e. Verified byte-identical to exact Git base; existing 1337 records unchanged; exactly two appended records.
- Coordinate approvals reuse /tmp/mh-dec2-newfacility-evidence.json, checked 2026-12-02. No new Places calls. Its previous snapshot hash aea861d4f392365be4ac4e71c8ee35a6bf6ae5084e85a237abe52768ab9ceb2d belongs to the earlier research snapshot; this task explicitly binds approved points to the exact candidate baseline above.
- Full per-target official URLs, facility URLs, coordinates, Maps links, original Places query/title/address/site/phone, source, date, rationale and new snapshot hash: tsuru-fukuroi-20261202-geocode-approvals.json. Seven new geocode targets (five nested and two top-level); before coordinates absent, displacement N/A. Facility-representative points, not surveyed doors.
- Reopened both card-specific government notices and museum page, plus all three Fukuroi municipal facility pages. Missing municipality-code mapping added only as validation requires it; printed official card code and city hall corporate number 9000020222160 confirm 22-216.

## Exact printed identity

- https://www.city.tsuru.yamanashi.jp/material/images/group/13/gesui_manhole3syu.png : right-hand 第30弾 card visibly reads 19-204-C001. Same design/code as imported GKP image 19-204-C-01.jpg. Visually inspected both images.
- https://www.city.fukuroi.shizuoka.jp/material/images/group/64/mhcard2.jpg : printed 22-216-A001, 浅羽 design, matches imported 22-216-A-01.jpg. Visually inspected both images.
- Imported metadata used for image URL, issue date and series; IDs independently confirmed from official printed images, not inferred solely from names.

## Adopted / held

- Adopted IDs: 19-204-c-01 and 22-216-a-01. Both official-first, 配布開始前, distributionStartsOn 2026-12-18.
- Tsuru city hall: daily Dec18–28, 9–17 including weekend/holiday guard desk. Reused A001 reviewed city hall point only, not stale weekday-only hours/closure.
- Museum officially starts 2027-01-05, NOT Jan4; card hours 9–16. Preserved full Monday, holiday-next-day (Monday holiday exception), third Tuesday, year-end and special-arrangement closure prose.
- Museum runtime pin held: place-tsuru-c-museum-held. Existing schema cannot faithfully model these closures; valid existing excludedWeekdays covering all seven days is an intentional conservative no-pin hold, not a claim the museum is permanently closed. Official start, hours, facility point, closure prose and hold explanation remain in card details. No application/schema changes.
- Tsuru has no active map pin after Dec28, including Jan4 and Jan5; museum remains held pending separately authorized representation. Dec29–Jan4 explicitly no distribution.
- Fukuroi: Dec18 Cosmos ONLY; Dec19+ weekends/public holidays tourist desk 9–17; Dec21+ weekdays city hall 3F 9–16 (correcting imported 9–17). Every annual Dec29–Jan3 day closes all outlets.
- No generic calendar feature added; existing cautious future holiday-year behavior retained.

## Verification

- Pre-history validate:data: 1339 passed; npm test: 180/180 passed; geocode review audit: 0 objective issues; location summary generated.
- Calendar integration subset: 41/41 passed. Added 23 date-boundary production map-function cases plus identity/closure test: prestart, opening day, first weekend, Dec21 office start, Dec28/29, each six year-end dates, Jan4/5, Monday holiday, holiday-next-day, ordinary Monday, third Tuesday, Wednesday holiday, following annual closure, unknown holiday year. Actual normalization, active selection, GeoJSON place IDs/coordinates/hours executed using existing VM integration pattern.
- sync:geocode-review-cache run; retained original cache plus ONLY nine approved target-key/query results. No unrelated cleanup retained. update:codes updated seven new targets only.
- Exact-base snapshot/two-additions-only assertions passed before history generation. History batch 2026-12-02-a5727e222dfd contains exactly two additions.
- No browser/deployment/live-site claim: local data candidate verified through actual production map functions. Parent performs fresh independent review before integration. No push/PR/merge.

- Post-history validate:data: 1339 passed; npm test: 180/180 passed; git diff --check passed. Original cache equality after removing only new target results verified. Existing history policy retains 24 batches: oldest baseline batch pruned automatically; other 23 baseline batches unchanged.

## Latest integration — 2026-12-02
Merged calendar candidate c1538e9fb4cba4b4092b1d5bcd965a459b7f3ee5, including official follow-up 40 and English temporal-bound fixes. Rebound the unchanged seven approvals to exact snapshot SHA256 4c2655bae946bb0315e0297963aadbc627ec89dd6ec9c12345dd4ef211fa612e; no target coordinates or sources changed. Existing 1337 records remain equal. Original approval baseline retained in JSON. History regenerated from this exact snapshot; newest 23 calendar batches retained and two-card addition only. All 188 tests passed (49 integration), validate1339, geocode0, diff-check clean. Parent still verifies eventual main ancestry and independent final review before publication.
