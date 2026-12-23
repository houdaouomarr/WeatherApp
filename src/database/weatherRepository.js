import { getCityById } from './citiesRepository.js';

const WEATHER_COLUMNS = `
  id,
  city_id AS cityId,
  temperature,
  humidity,
  wind_speed AS windSpeed,
  condition,
  recorded_at AS recordedAt
`;

function normalizeOptionalNumber(value, label) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`${label} doit être un nombre valide`);
  }
  return number;
}

function normalizeRequiredNumber(value, label) {
  if (value === null || value === undefined || value === '') {
    throw new Error(`${label} est obligatoire`);
  }
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`${label} doit être un nombre valide`);
  }
  return number;
}

function normalizeCondition(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text.length > 0 ? text : null;
}

export async function addWeatherRecord(
  db,
  { cityId, temperature, humidity = null, windSpeed = null, condition = null, recordedAt = null }
) {
  const city = await getCityById(db, cityId);
  if (!city) {
    throw new Error(`Impossible d'ajouter un relevé : ville introuvable (id ${cityId})`);
  }

  const result = await db.runAsync(
    `INSERT INTO WeatherRecords (city_id, temperature, humidity, wind_speed, condition, recorded_at)
     VALUES (?, ?, ?, ?, ?, COALESCE(?, datetime('now')))`,
    [
      city.id,
      normalizeRequiredNumber(temperature, 'La température'),
      normalizeOptionalNumber(humidity, "L'humidité"),
      normalizeOptionalNumber(windSpeed, 'La vitesse du vent'),
      normalizeCondition(condition),
      recordedAt ? String(recordedAt) : null,
    ]
  );

  return getWeatherRecordById(db, result.lastInsertRowId);
}

export async function getWeatherRecordById(db, id) {
  return db.getFirstAsync(`SELECT ${WEATHER_COLUMNS} FROM WeatherRecords WHERE id = ?`, [id]);
}

export async function getWeatherRecordsByCity(db, cityId, { limit = 50 } = {}) {
  const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 50;
  return db.getAllAsync(
    `SELECT ${WEATHER_COLUMNS}
     FROM WeatherRecords
     WHERE city_id = ?
     ORDER BY recorded_at DESC, id DESC
     LIMIT ?`,
    [cityId, safeLimit]
  );
}

export async function getLatestWeatherByCity(db, cityId) {
  return db.getFirstAsync(
    `SELECT ${WEATHER_COLUMNS}
     FROM WeatherRecords
     WHERE city_id = ?
     ORDER BY recorded_at DESC, id DESC
     LIMIT 1`,
    [cityId]
  );
}

export async function countWeatherRecordsByCity(db, cityId) {
  const row = await db.getFirstAsync(
    'SELECT COUNT(*) AS count FROM WeatherRecords WHERE city_id = ?',
    [cityId]
  );
  return row?.count ?? 0;
}

export async function getCitiesWithLatestWeather(db) {
  return db.getAllAsync(`
    SELECT
      c.id AS cityId,
      c.name,
      c.country,
      c.latitude,
      c.longitude,
      c.created_at AS createdAt,
      c.updated_at AS updatedAt,
      w.id AS weatherId,
      w.temperature,
      w.humidity,
      w.wind_speed AS windSpeed,
      w.condition,
      w.recorded_at AS recordedAt,
      (SELECT COUNT(*) FROM WeatherRecords wr WHERE wr.city_id = c.id) AS weatherRecordsCount
    FROM Cities c
    LEFT JOIN WeatherRecords w ON w.id = (
      SELECT latest.id
      FROM WeatherRecords latest
      WHERE latest.city_id = c.id
      ORDER BY latest.recorded_at DESC, latest.id DESC
      LIMIT 1
    )
    ORDER BY c.name COLLATE NOCASE
  `);
}

export async function getCityWithWeatherHistory(db, cityId) {
  return db.getAllAsync(
    `
    SELECT
      c.id AS cityId,
      c.name AS cityName,
      c.country,
      c.latitude,
      c.longitude,
      w.id AS weatherId,
      w.temperature,
      w.humidity,
      w.wind_speed AS windSpeed,
      w.condition,
      w.recorded_at AS recordedAt
    FROM Cities c
    INNER JOIN WeatherRecords w ON w.city_id = c.id
    WHERE c.id = ?
    ORDER BY w.recorded_at DESC, w.id DESC
    `,
    [cityId]
  );
}
