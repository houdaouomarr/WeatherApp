import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { getWeather } from '../api/weatherApi';
import { saveWeatherSnapshot } from '../database/weatherService';

const WeatherContext = createContext(null);

export function WeatherProvider({ children }) {
  const db = useSQLiteContext();
  const [city, setCity] = useState('Casablanca');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        setLoading(true);
        setError(null);
        const data = await getWeather(city);
        if (!cancelled) setWeather(data);
        try {
          await saveWeatherSnapshot(db, data);
        } catch (dbError) {
          console.warn('Sauvegarde météo impossible :', dbError.message);
        }
      } catch (err) {
        if (!cancelled) {
          setWeather(null);
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadWeather();
    return () => {
      cancelled = true;
    };
  }, [city, reloadKey, db]);

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  return (
    <WeatherContext.Provider
      value={{ city, setCity, weather, loading, error, reload }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather doit être utilisé dans un WeatherProvider');
  }
  return context;
}
