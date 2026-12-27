import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

import {
  DATABASE_NAME,
  DEFAULT_CITIES,
  SCHEMA_VERSION,
  initializeDatabase,
  seedDefaultCities,
} from '../src/database/schema.js';
import {
  addCity,
  deleteCity,
  getCities,
  getCityById,
  getCityByName,
  updateCity,
} from '../src/database/citiesRepository.js';
import {
  addWeatherRecord,
  countWeatherRecordsByCity,
  getCitiesWithLatestWeather,
  getCityWithWeatherHistory,
  getLatestWeatherByCity,
  getWeatherRecordsByCity,
} from '../src/database/weatherRepository.js';
import { saveWeatherSnapshot } from '../src/database/weatherService.js';
import {
  addFavorite,
  getFavoriteCities,
  isFavorite,
  removeFavorite,
} from '../src/database/favoritesRepository.js';
import { getWeather } from '../src/api/weatherApi.js';

function createExpoLikeDatabase() {
  const raw = new DatabaseSync(':memory:');

  const normalizeParams = (params) => {
    if (params === undefined) return [];
    return Array.isArray(params) ? params : [params];
  };

  return {
    raw,
    async execAsync(source) {
      raw.exec(source);
    },
    async runAsync(source, params) {
      const result = raw.prepare(source).run(...normalizeParams(params));
      return {
        changes: Number(result.changes),
        lastInsertRowId: Number(result.lastInsertRowid),
      };
    },
    async getFirstAsync(source, params) {
      const row = raw.prepare(source).get(...normalizeParams(params));
      return row ? { ...row } : null;
    },
    async getAllAsync(source, params) {
      return raw
        .prepare(source)
        .all(...normalizeParams(params))
        .map((row) => ({ ...row }));
    },
  };
}

async function createTestDatabase({ seed = false } = {}) {
  const db = createExpoLikeDatabase();
  await initializeDatabase(db, { seed });
  return db;
}

describe('SQLite - initialisation et schéma', () => {
  test('crée les tables Cities et WeatherRecords avec PK, FK et index', async (t) => {
    const db = await createTestDatabase();
    t.after(() => db.raw.close());

    const tables = await db.getAllAsync(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('Cities', 'WeatherRecords') ORDER BY name"
    );
    assert.deepEqual(
      tables.map((table) => table.name),
      ['Cities', 'WeatherRecords']
    );

    const cityColumns = await db.getAllAsync("PRAGMA table_info('Cities')");
    const cityPrimaryKey = cityColumns.find((column) => column.name === 'id');
    assert.equal(cityPrimaryKey.pk, 1);
    assert.ok(cityColumns.some((column) => column.name === 'name' && column.notnull === 1));

    const weatherColumns = await db.getAllAsync("PRAGMA table_info('WeatherRecords')");
    const weatherPrimaryKey = weatherColumns.find((column) => column.name === 'id');
    const cityIdColumn = weatherColumns.find((column) => column.name === 'city_id');
    assert.equal(weatherPrimaryKey.pk, 1);
    assert.equal(cityIdColumn.notnull, 1);

    const foreignKeys = await db.getAllAsync("PRAGMA foreign_key_list('WeatherRecords')");
    assert.equal(foreignKeys.length, 1);
    assert.equal(foreignKeys[0].table, 'Cities');
    assert.equal(foreignKeys[0].from, 'city_id');
    assert.equal(foreignKeys[0].to, 'id');
    assert.equal(foreignKeys[0].on_delete, 'CASCADE');

    const indexes = await db.getAllAsync(
      "SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'WeatherRecords'"
    );
    const indexNames = indexes.map((index) => index.name);
    assert.ok(indexNames.includes('idx_weather_records_city_id'));
    assert.ok(indexNames.includes('idx_weather_records_city_recorded_at'));

    const version = await db.getFirstAsync('PRAGMA user_version');
    assert.equal(version.user_version, SCHEMA_VERSION);

    const foreignKeysEnabled = await db.getFirstAsync('PRAGMA foreign_keys');
    assert.equal(foreignKeysEnabled.foreign_keys, 1);
  });

  test('initialise la base avec les villes par défaut sans doublon', async (t) => {
    const db = await createTestDatabase({ seed: true });
    t.after(() => db.raw.close());

    const cities = await getCities(db);
    assert.equal(cities.length, DEFAULT_CITIES.length);
    assert.deepEqual(
      cities.map((city) => city.name),
      DEFAULT_CITIES.map((city) => city.name).sort((a, b) =>
        a.localeCompare(b, 'fr', { sensitivity: 'base' })
      )
    );

    const insertedAgain = await seedDefaultCities(db);
    assert.equal(insertedAgain, 0);
    assert.equal((await getCities(db)).length, DEFAULT_CITIES.length);
    assert.equal(DATABASE_NAME, 'weatherapp.db');
  });
});

describe('CRUD des villes', () => {
  test('ajoute, lit, modifie et supprime une ville', async (t) => {
    const db = await createTestDatabase();
    t.after(() => db.raw.close());

    const paris = await addCity(db, {
      name: '  Paris  ',
      country: 'France',
      latitude: 48.8566,
      longitude: 2.3522,
    });
    assert.ok(paris.id > 0);
    assert.equal(paris.name, 'Paris');
    assert.equal(paris.country, 'France');
    assert.equal(paris.latitude, 48.8566);
    assert.equal(paris.longitude, 2.3522);
    assert.ok(paris.createdAt);
    assert.ok(paris.updatedAt);

    const lyon = await addCity(db, { name: 'Lyon', country: 'France' });
    assert.ok(lyon.id > paris.id);

    const cities = await getCities(db);
    assert.deepEqual(
      cities.map((city) => city.name),
      ['Lyon', 'Paris']
    );

    assert.equal((await getCityById(db, paris.id)).name, 'Paris');
    assert.equal((await getCityByName(db, 'PARIS')).id, paris.id);

    const updated = await updateCity(db, paris.id, {
      name: 'Paris Centre',
      country: 'France',
      latitude: 48.84,
    });
    assert.equal(updated.name, 'Paris Centre');
    assert.equal(updated.country, 'France');
    assert.equal(updated.latitude, 48.84);
    assert.equal(updated.longitude, 2.3522);

    assert.equal(await deleteCity(db, lyon.id), true);
    assert.equal(await deleteCity(db, lyon.id), false);
    assert.equal(await getCityById(db, lyon.id), null);
    assert.equal((await getCities(db)).length, 1);
  });

  test('refuse les noms vides, les doublons et les mises à jour invalides', async (t) => {
    const db = await createTestDatabase();
    t.after(() => db.raw.close());

    await assert.rejects(() => addCity(db, { name: '   ' }), /obligatoire/);
    await assert.rejects(() => addCity(db, { name: null }), /obligatoire/);

    const paris = await addCity(db, { name: 'Paris' });
    await assert.rejects(() => addCity(db, { name: 'paris' }), /existe déjà/);
    await addCity(db, { name: 'Lyon' });

    await assert.rejects(
      () => updateCity(db, paris.id, { name: 'LYON' }),
      /existe déjà/
    );
    await assert.rejects(
      () => updateCity(db, 9999, { name: 'Inconnue' }),
      /introuvable/
    );
    await assert.rejects(
      () => updateCity(db, paris.id, { latitude: 'abc' }),
      /nombres valides/
    );
  });
});

describe('Relevés météo, relation One-to-Many et JOIN', () => {
  test('un relevé appartient à une seule ville et une ville a plusieurs relevés', async (t) => {
    const db = await createTestDatabase();
    t.after(() => db.raw.close());

    const casablanca = await addCity(db, { name: 'Casablanca', country: 'Maroc' });
    const rabat = await addCity(db, { name: 'Rabat', country: 'Maroc' });
    const agadir = await addCity(db, { name: 'Agadir', country: 'Maroc' });

    const first = await addWeatherRecord(db, {
      cityId: casablanca.id,
      temperature: 20,
      humidity: 60,
      windSpeed: 10,
      condition: 'Nuageux',
      recordedAt: '2026-01-01 08:00:00',
    });
    const second = await addWeatherRecord(db, {
      cityId: casablanca.id,
      temperature: 24,
      humidity: 50,
      windSpeed: 12,
      condition: 'Ensoleillé',
      recordedAt: '2026-01-02 12:00:00',
    });
    const rabatRecord = await addWeatherRecord(db, {
      cityId: rabat.id,
      temperature: 18,
      condition: 'Pluie',
      recordedAt: '2026-01-02 09:00:00',
    });

    assert.ok(first.id > 0);
    assert.equal(first.cityId, casablanca.id);
    assert.equal(first.temperature, 20);
    assert.equal(first.windSpeed, 10);
    assert.equal(second.condition, 'Ensoleillé');
    assert.equal(rabatRecord.cityId, rabat.id);

    const history = await getWeatherRecordsByCity(db, casablanca.id);
    assert.deepEqual(
      history.map((record) => record.id),
      [second.id, first.id]
    );
    assert.equal((await getLatestWeatherByCity(db, casablanca.id)).id, second.id);
    assert.equal(await countWeatherRecordsByCity(db, casablanca.id), 2);
    assert.deepEqual(await getWeatherRecordsByCity(db, agadir.id), []);

    await assert.rejects(
      () => addWeatherRecord(db, { cityId: 9999, temperature: 20 }),
      /introuvable/
    );
    await assert.rejects(
      () => addWeatherRecord(db, { cityId: casablanca.id, temperature: 'abc' }),
      /nombre valide/
    );

    assert.throws(() =>
      db.raw
        .prepare('INSERT INTO WeatherRecords (city_id, temperature) VALUES (?, ?)')
        .run(9999, 20)
    );
  });

  test('LEFT JOIN retourne la dernière météo et INNER JOIN l’historique complet', async (t) => {
    const db = await createTestDatabase();
    t.after(() => db.raw.close());

    const casablanca = await addCity(db, { name: 'Casablanca', country: 'Maroc' });
    const rabat = await addCity(db, { name: 'Rabat', country: 'Maroc' });
    const agadir = await addCity(db, { name: 'Agadir', country: 'Maroc' });

    const first = await addWeatherRecord(db, {
      cityId: casablanca.id,
      temperature: 20,
      condition: 'Nuageux',
      recordedAt: '2026-01-01 08:00:00',
    });
    const second = await addWeatherRecord(db, {
      cityId: casablanca.id,
      temperature: 24,
      condition: 'Ensoleillé',
      recordedAt: '2026-01-02 12:00:00',
    });
    const rabatRecord = await addWeatherRecord(db, {
      cityId: rabat.id,
      temperature: 18,
      condition: 'Pluie',
      recordedAt: '2026-01-02 09:00:00',
    });

    const citiesWithWeather = await getCitiesWithLatestWeather(db);
    assert.deepEqual(
      citiesWithWeather.map((city) => city.name),
      ['Agadir', 'Casablanca', 'Rabat']
    );

    const casablancaJoined = citiesWithWeather.find(
      (city) => city.cityId === casablanca.id
    );
    assert.equal(casablancaJoined.weatherId, second.id);
    assert.equal(casablancaJoined.temperature, 24);
    assert.equal(casablancaJoined.condition, 'Ensoleillé');
    assert.equal(casablancaJoined.weatherRecordsCount, 2);

    const rabatJoined = citiesWithWeather.find((city) => city.cityId === rabat.id);
    assert.equal(rabatJoined.weatherId, rabatRecord.id);
    assert.equal(rabatJoined.weatherRecordsCount, 1);

    const agadirJoined = citiesWithWeather.find((city) => city.cityId === agadir.id);
    assert.equal(agadirJoined.weatherId, null);
    assert.equal(agadirJoined.temperature, null);
    assert.equal(agadirJoined.weatherRecordsCount, 0);

    const fullHistory = await getCityWithWeatherHistory(db, casablanca.id);
    assert.equal(fullHistory.length, 2);
    assert.equal(fullHistory[0].weatherId, second.id);
    assert.equal(fullHistory[1].weatherId, first.id);
    assert.ok(fullHistory.every((row) => row.cityId === casablanca.id));
    assert.ok(fullHistory.every((row) => row.cityName === 'Casablanca'));
    assert.equal(first.id > 0, true);
  });

  test('la suppression d’une ville supprime ses relevés (ON DELETE CASCADE)', async (t) => {
    const db = await createTestDatabase();
    t.after(() => db.raw.close());

    const city = await addCity(db, { name: 'Tanger', country: 'Maroc' });
    await addWeatherRecord(db, { cityId: city.id, temperature: 21, condition: 'Nuageux' });
    await addWeatherRecord(db, { cityId: city.id, temperature: 23, condition: 'Ensoleillé' });

    assert.equal(await countWeatherRecordsByCity(db, city.id), 2);
    assert.equal(await deleteCity(db, city.id), true);
    assert.equal(await countWeatherRecordsByCity(db, city.id), 0);
    assert.deepEqual(await getCityWithWeatherHistory(db, city.id), []);

    const remaining = await db.getFirstAsync(
      'SELECT COUNT(*) AS count FROM WeatherRecords WHERE city_id = ?',
      [city.id]
    );
    assert.equal(remaining.count, 0);
  });
});

describe('Service de sauvegarde météo', () => {
  test('crée la ville si nécessaire et enregistre chaque relevé', async (t) => {
    const db = await createTestDatabase();
    t.after(() => db.raw.close());

    const weather = {
      current: {
        city: 'Fès',
        temperature: 25,
        humidity: 40,
        windSpeed: 8,
        condition: 'Ensoleillé',
      },
    };

    const record = await saveWeatherSnapshot(db, weather);
    assert.ok(record.id > 0);
    assert.equal(record.temperature, 25);
    assert.equal(record.humidity, 40);
    assert.equal(record.windSpeed, 8);
    assert.equal(record.condition, 'Ensoleillé');

    const city = await getCityByName(db, 'Fès');
    assert.equal(record.cityId, city.id);

    await saveWeatherSnapshot(db, weather);
    assert.equal((await getCities(db)).length, 1);
    assert.equal(await countWeatherRecordsByCity(db, city.id), 2);
    assert.equal(await saveWeatherSnapshot(db, null), null);
  });
});

describe('Favoris SQLite', () => {
  test('ajoute, liste, retire et supprime les favoris avec leur ville', async (t) => {
    const db = await createTestDatabase();
    t.after(() => db.raw.close());

    const tanger = await addCity(db, { name: 'Tanger' });
    const fes = await addCity(db, { name: 'Fès' });

    assert.equal(await isFavorite(db, tanger.id), false);
    assert.equal(await addFavorite(db, tanger.id), true);
    assert.equal(await addFavorite(db, tanger.id), false);
    assert.equal(await addFavorite(db, fes.id), true);
    assert.equal(await isFavorite(db, tanger.id), true);
    assert.deepEqual(
      (await getFavoriteCities(db)).map((city) => city.name),
      ['Fès', 'Tanger']
    );

    assert.equal(await removeFavorite(db, tanger.id), true);
    assert.equal(await removeFavorite(db, tanger.id), false);
    assert.equal(await isFavorite(db, tanger.id), false);

    await deleteCity(db, fes.id);
    assert.deepEqual(await getFavoriteCities(db), []);
  });
});

describe('API météo - prévisions', () => {
  test('retourne les cinq jours suivants, jusqu’au vendredi', async (t) => {
    const originalFetch = globalThis.fetch;
    const urls = [];
    t.after(() => {
      globalThis.fetch = originalFetch;
    });

    globalThis.fetch = async (url) => {
      const requestUrl = String(url);
      urls.push(requestUrl);
      if (requestUrl.includes('/v1/search')) {
        return {
          ok: true,
          json: async () => ({ results: [{ name: 'Meknès', latitude: 33.89, longitude: -5.55 }] }),
        };
      }

      return {
        ok: true,
        json: async () => ({
          current: {
            temperature_2m: 20,
            relative_humidity_2m: 55,
            wind_speed_10m: 10,
            weather_code: 0,
          },
          daily: {
            time: [
              '2024-01-07',
              '2024-01-08',
              '2024-01-09',
              '2024-01-10',
              '2024-01-11',
              '2024-01-12',
            ],
            temperature_2m_max: [20, 21, 22, 23, 24, 25],
            temperature_2m_min: [10, 11, 12, 13, 14, 15],
            weather_code: [0, 1, 2, 3, 45, 61],
          },
        }),
      };
    };

    const weather = await getWeather('Meknes');
    assert.deepEqual(
      weather.forecast.map((day) => day.day),
      ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi']
    );
    assert.equal(weather.forecast.at(-1).tempMax, 25);
    assert.ok(urls.some((url) => url.includes('forecast_days=6')));
  });
});
