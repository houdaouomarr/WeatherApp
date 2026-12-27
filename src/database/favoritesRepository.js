
async function ensureFavoritesTable(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS Favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      city_id INTEGER NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (city_id) REFERENCES Cities(id)
        ON DELETE CASCADE
    );
  `);
}

export async function addFavorite(db, cityId) {
  await ensureFavoritesTable(db);

  const result = await db.runAsync(
    'INSERT OR IGNORE INTO Favorites (city_id) VALUES (?)',
    [cityId]
  );

  return result.changes > 0;
}

export async function removeFavorite(db, cityId) {
  await ensureFavoritesTable(db);

  const result = await db.runAsync(
    'DELETE FROM Favorites WHERE city_id = ?',
    [cityId]
  );

  return result.changes > 0;
}

export async function getFavoriteCities(db) {
  await ensureFavoritesTable(db);

  return db.getAllAsync(`
    SELECT Cities.*
    FROM Cities
    INNER JOIN Favorites ON Cities.id = Favorites.city_id
    ORDER BY Cities.name COLLATE NOCASE
  `);
}

export async function isFavorite(db, cityId) {
  await ensureFavoritesTable(db);

  const result = await db.getFirstAsync(
    'SELECT id FROM Favorites WHERE city_id = ?',
    [cityId]
  );

  return result !== null;
}
