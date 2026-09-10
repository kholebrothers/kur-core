import test from 'node:test';
import assert from 'node:assert/strict';
import { mondzyklus, MOND0, MOND, lokalesDatum } from '../domaene/mond.js';

test('Der Zyklus wechselt am mittleren Neumond ohne Lücke', () => {
  const grenze = MOND0 + 330 * MOND * 86400000;
  const davor = mondzyklus(new Date(Math.floor(grenze) - 1));
  const danach = mondzyklus(new Date(Math.ceil(grenze)));
  assert.equal(danach.nummer, davor.nummer + 1);
  assert.equal(davor.ende.getTime(), danach.start.getTime());
  assert.ok(danach.fortschritt < 0.000001);
});

test('Lokale Tage bleiben über den Sommerzeitwechsel eindeutig und lückenlos', () => {
  process.env.TZ = 'Europe/Berlin';
  const z = mondzyklus(new Date(2026, 2, 29, 23, 30));
  assert.equal(z.heute, '2026-03-29');
  assert.equal(z.tage.filter(t => t.heute).length, 1);
  assert.equal(new Set(z.tage.map(t => t.datum)).size, z.tage.length);
  for (let i = 1; i < z.tage.length; i++) {
    const [j, m, t] = z.tage[i-1].datum.split('-').map(Number);
    assert.equal(z.tage[i].datum, lokalesDatum(new Date(j, m-1, t+1)));
  }
  assert.ok(z.tage.filter(t => t.zukunft).every(t => t.datum > z.heute));
});

test('Heute folgt der lokalen Zeitzone statt dem UTC-Datum', () => {
  process.env.TZ = 'America/Los_Angeles';
  assert.equal(mondzyklus(new Date('2026-09-10T02:00:00Z')).heute, '2026-09-09');
});
