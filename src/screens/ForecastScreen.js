import React from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import ForecastCard from '../components/ForecastCard';
import { mockForecast } from '../data/mockWeather';

export default function ForecastScreen() {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Prévisions sur 5 jours</Text>

      {mockForecast.map((item) => (
        <ForecastCard
          key={item.day}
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
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#102A43',
    marginBottom: 20,
  },
});