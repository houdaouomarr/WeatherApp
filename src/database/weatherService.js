import { addCity, getCityByName } from './citiesRepository.js';
import { addWeatherRecord } from './weatherRepository.js';

export async function findOrCreateCity(db, name) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName) {
    throw new Error('Le nom de la ville est obligatoire');
  }

  const existing = await getCityByName(db, cleanName);
  if (existing) return existing;

  try {
    return await addCity(db, { name: cleanName });
  } catch (error) {
    if (error.code === 'CITY_ALREADY_EXISTS') {
      return getCityByName(db, cleanName);
    }
    throw error;
  }
}

export async function saveWeatherSnapshot(db, weather) {
  const current = weather?.current;
  if (!current?.city) return null;

  const city = await findOrCreateCity(db, current.city);
  return addWeatherRecord(db, {
    cityId: city.id,
    temperature: current.temperature,
    humidity: current.humidity ?? null,
    windSpeed: current.windSpeed ?? null,
    condition: current.condition ?? null,
  });
}
