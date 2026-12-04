// Snelle controles zonder browser: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = {};
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL("../public/js/content.js", import.meta.url), "utf8"), ctx);
vm.runInContext(readFileSync(new URL("../public/js/agenda.js", import.meta.url), "utf8"), ctx);
vm.runInContext("this.planDates=planDates;this.buildIcs=buildIcs;this.MODS=MODS;this.DAYS=DAYS", ctx);
const { planDates, buildIcs, MODS, DAYS } = ctx;

const S = (day, q = "Welke vraag?") => ({ day, title: day + " · test", q });

test("sessies vallen op maandag, woensdag en vrijdag", () => {
  const now = new Date(2026, 11, 4, 20, 0); // vrijdag 4 december 2026, 20:00
  const out = planDates([S("Ma"), S("Wo"), S("Vr"), S("Ma")], "19:00", now);
  assert.deepEqual([...out.map((x) => x.date)], ["20261207", "20261209", "20261211", "20261214"]);
});

test("vandaag telt mee als de gekozen tijd nog moet komen", () => {
  const now = new Date(2026, 11, 4, 8, 0); // vrijdag 08:00
  assert.equal(planDates([S("Vr")], "19:00", now)[0].date, "20261204");
  assert.equal(planDates([S("Vr")], "07:30", now)[0].date, "20261211");
});

test("het agendabestand bevat tijd, vraag en een UID per datum", () => {
  const now = new Date(2026, 11, 4, 20, 0);
  const items = planDates([S("Ma", "Op welk moment wilde je stoppen, en waarom?")], "07:30", now);
  const ics = buildIcs(items, "07:30", "https://x.test", now);
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART;TZID=Europe\/Amsterdam:20261207T073000/);
  assert.match(ics, /UID:20261207@mental-athletics/);
  assert.match(ics.replace(/\r\n /g, ""), /wilde je stoppen\\, en waarom\?/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  for (const line of ics.split("\r\n")) assert.ok(line.length <= 75, line);
});

test("de agenda bevat alleen programma-inhoud", () => {
  const now = new Date(2026, 11, 4, 20, 0);
  const items = planDates(DAYS.map((d) => ({ day: d, title: MODS[0].d[d].p, q: MODS[0].d[d].q })), "19:00", now);
  const ics = buildIcs(items, "19:00", "https://x.test", now);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 3);
  assert.doesNotMatch(ics, /ma-v3|log|checkins/i);
});

test("een ongeldige tijd valt terug op 19:00", () => {
  const now = new Date(2026, 11, 4, 8, 0);
  assert.match(buildIcs(planDates([S("Vr")], "19:00", now), "kapot", "https://x.test", now), /T190000/);
});
