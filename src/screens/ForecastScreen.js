import React from 'react';
import { ScrollView, View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import ForecastCard from '../components/ForecastCard';
import { useWeather } from '../context/WeatherContext';

export default function ForecastScreen() {
  const { weather, loading, error, reload } = useWeather();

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
        <TouchableOpacity style={styles.retry} onPress={reload}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!weather) return null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Prévisions sur les 5 prochains jours</Text>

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
  retry: {
    marginTop: 16,
    backgroundColor: '#102A43',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryText: { color: 'white', fontWeight: '600' },
});
