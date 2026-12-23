const CITY_COLUMNS = `
  id,
  name,
  country,
  latitude,
  longitude,
  created_at AS createdAt,
  updated_at AS updatedAt
`;

function validateCityName(name) {
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw new Error('Le nom de la ville est obligatoire');
  }
  return name.trim();
}

function normalizeText(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text.length > 0 ? text : null;
}

function normalizeCoordinate(value) {
  if (value === null || value === undefined || value === '') return null;
  const coordinate = Number(value);
  if (!Number.isFinite(coordinate)) {
    throw new Error('Les coordonnées doivent être des nombres valides');
  }
  return coordinate;
}

function createDuplicateCityError(name) {
  const error = new Error(`La ville "${name}" existe déjà`);
  error.code = 'CITY_ALREADY_EXISTS';
  return error;
}

export async function addCity(db, { name, country = null, latitude = null, longitude = null }) {
  const cleanName = validateCityName(name);
  const existing = await getCityByName(db, cleanName);
  if (existing) {
    throw createDuplicateCityError(cleanName);
  }

  const result = await db.runAsync(
    'INSERT INTO Cities (name, country, latitude, longitude) VALUES (?, ?, ?, ?)',
    [cleanName, normalizeText(country), normalizeCoordinate(latitude), normalizeCoordinate(longitude)]
  );

  return getCityById(db, result.lastInsertRowId);
}

export async function getCities(db) {
  return db.getAllAsync(`SELECT ${CITY_COLUMNS} FROM Cities ORDER BY name COLLATE NOCASE`);
}

export async function getCityById(db, id) {
  return db.getFirstAsync(`SELECT ${CITY_COLUMNS} FROM Cities WHERE id = ?`, [id]);
}

export async function getCityByName(db, name) {
  const cleanName = validateCityName(name);
  return db.getFirstAsync(`SELECT ${CITY_COLUMNS} FROM Cities WHERE name = ?`, [cleanName]);
}

export async function updateCity(db, id, updates = {}) {
  const current = await getCityById(db, id);
  if (!current) {
    throw new Error(`Ville introuvable (id ${id})`);
  }

  const fields = [];
  const values = [];

  if (Object.prototype.hasOwnProperty.call(updates, 'name')) {
    const cleanName = validateCityName(updates.name);
    const duplicate = await getCityByName(db, cleanName);
    if (duplicate && duplicate.id !== current.id) {
      throw createDuplicateCityError(cleanName);
    }
    fields.push('name = ?');
    values.push(cleanName);
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'country')) {
    fields.push('country = ?');
    values.push(normalizeText(updates.country));
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'latitude')) {
    fields.push('latitude = ?');
    values.push(normalizeCoordinate(updates.latitude));
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'longitude')) {
    fields.push('longitude = ?');
    values.push(normalizeCoordinate(updates.longitude));
  }

  if (fields.length === 0) {
    return current;
  }

  fields.push("updated_at = datetime('now')");
  await db.runAsync(`UPDATE Cities SET ${fields.join(', ')} WHERE id = ?`, [...values, id]);

  return getCityById(db, id);
}

export async function deleteCity(db, id) {
  const result = await db.runAsync('DELETE FROM Cities WHERE id = ?', [id]);
  return result.changes > 0;
}
