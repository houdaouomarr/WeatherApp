export const DATABASE_NAME = 'weatherapp.db';
export const SCHEMA_VERSION = 1;

export const DEFAULT_CITIES = [
  { name: 'Casablanca', country: 'Maroc', latitude: 33.5731, longitude: -7.5898 },
  { name: 'Rabat', country: 'Maroc', latitude: 34.0209, longitude: -6.8416 },
  { name: 'Marrakech', country: 'Maroc', latitude: 31.6295, longitude: -7.9811 },
  { name: 'Tanger', country: 'Maroc', latitude: 35.7595, longitude: -5.834 },
  { name: 'Fès', country: 'Maroc', latitude: 34.0331, longitude: -5.0003 },
  { name: 'Agadir', country: 'Maroc', latitude: 30.4278, longitude: -9.5981 },
];

export const CREATE_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS Cities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  country TEXT,
  latitude REAL,
  longitude REAL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS WeatherRecords (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  city_id INTEGER NOT NULL,
  temperature REAL NOT NULL,
  humidity REAL,
  wind_speed REAL,
  condition TEXT,
  recorded_at TEXT NOT NULL DEFAULT (datetime('now')),
  CONSTRAINT fk_weather_records_city
    FOREIGN KEY (city_id) REFERENCES Cities (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_weather_records_city_id
  ON WeatherRecords (city_id);

CREATE INDEX IF NOT EXISTS idx_weather_records_city_recorded_at
  ON WeatherRecords (city_id, recorded_at DESC);
`;

export async function seedDefaultCities(db) {
  const row = await db.getFirstAsync('SELECT COUNT(*) AS count FROM Cities');
  if ((row?.count ?? 0) > 0) {
    return 0;
  }

  let inserted = 0;
  for (const city of DEFAULT_CITIES) {
    const result = await db.runAsync(
      'INSERT OR IGNORE INTO Cities (name, country, latitude, longitude) VALUES (?, ?, ?, ?)',
      [city.name, city.country, city.latitude, city.longitude]
    );
    inserted += result.changes;
  }
  return inserted;
}

export async function initializeDatabase(db, { seed = true } = {}) {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion < SCHEMA_VERSION) {
    await db.execAsync(CREATE_SCHEMA_SQL);
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  }

  if (seed) {
    await seedDefaultCities(db);
  }
}
