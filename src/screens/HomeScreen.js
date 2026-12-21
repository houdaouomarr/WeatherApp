import React from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import WeatherCard from '../components/WeatherCard';
import { useWeather } from '../context/WeatherContext';

export default function HomeScreen() {
  const { weather, loading, error, reload } = useWeather();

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
        <TouchableOpacity style={styles.retry} onPress={reload}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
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
  retry: {
    marginTop: 16,
    backgroundColor: '#102A43',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryText: { color: 'white', fontWeight: '600' },
});
