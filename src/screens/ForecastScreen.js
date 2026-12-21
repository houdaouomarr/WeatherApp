import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import ForecastCard from '../components/ForecastCard';
import { getWeather } from '../api/weatherApi';

export default function ForecastScreen() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadForecast() {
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

    loadForecast();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#102A43" />
        <Text style={styles.message}>Chargement...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!weather) return null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Prévisions sur 5 jours</Text>

      {weather.forecast.map((item, index) => (
        <ForecastCard
          key={index}
          day={item.day}
          tempMax={item.tempMax}
          tempMin={item.tempMin}
          condition={item.condition}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0F7FF' },
  content: { alignItems: 'center', padding: 16 },
  center: {
    flex: 1,
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#102A43',
    marginBottom: 20,
  },
  message: { marginTop: 12, fontSize: 16, color: '#486581' },
  error: { fontSize: 16, color: '#B42318', textAlign: 'center' },
});
