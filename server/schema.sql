-- Das Schema des Kerns. Tabellen und Spalten sind die der Vier-Wochen-Kur
-- (lifetracker/schema.sql) — Datenschlüssel sind unantastbar, und eine App,
-- die in Schritt 8 umzieht, soll ihre D1 behalten können.
--
-- Die Übernahme alter Einstellungen aus dem Tagesprotokoll fehlt hier mit
-- Absicht: sie war eine einmalige Migration der App, kein Teil des Schemas.

CREATE TABLE IF NOT EXISTS people (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS entries (
  date       TEXT NOT NULL,
  person_id  TEXT NOT NULL,
  habit      TEXT NOT NULL,
  value      TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (date, person_id, habit)
);
CREATE INDEX IF NOT EXISTS entries_by_date ON entries (date);
CREATE INDEX IF NOT EXISTS entries_by_person ON entries (person_id);

-- Einstellungen gehören nicht ins Tagesprotokoll: sie verfallen nicht mit
-- dem Log. "ab" ist der Tag, ab dem sie gelten.
CREATE TABLE IF NOT EXISTS settings (
  person_id  TEXT NOT NULL,
  key        TEXT NOT NULL,
  value      TEXT NOT NULL,
  ab         TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (person_id, key)
);

-- Namen sind die Identität — zweimal "Kim" wäre nicht auseinanderzuhalten.
CREATE UNIQUE INDEX IF NOT EXISTS people_by_name ON people (name COLLATE NOCASE);
