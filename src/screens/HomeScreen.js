import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import WeatherCard from '../components/WeatherCard';
import { getWeather } from '../api/weatherApi';

export default function HomeScreen() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        setLoading(true);
        setError(null);
        const data = await getWeather('Casablanca');
        if (!cancelled) setWeather(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadWeather();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#102A43" />
        <Text style={styles.message}>Chargement...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!weather) return null;

  const { current } = weather;

  return (
    <View style={styles.container}>
      <WeatherCard
        city={current.city}
        temperature={current.temperature}
        humidity={current.humidity}
        windSpeed={current.windSpeed}
        condition={current.condition}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  message: { marginTop: 12, fontSize: 16, color: '#486581' },
  error: { fontSize: 16, color: '#B42318', textAlign: 'center' },
});
