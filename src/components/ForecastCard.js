import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const icons = {
  'Ensoleillé': '☀️',
  'Nuageux': '☁️',
  'Pluie': '🌧️',
  'Neige': '❄️',
  'Orage': '⛈️',
};

// Props : le jour, les températures min/max et la condition
export default function ForecastCard({ day, tempMax, tempMin, condition }) {
  return (
    <View style={styles.card}>
      <Text style={styles.day}>{day}</Text>
      <Text style={styles.icon}>{icons[condition] || '🌡️'}</Text>
      <Text style={styles.condition}>{condition}</Text>
      <View style={styles.temps}>
        <Text style={styles.max}>{tempMax}°</Text>
        <Text style={styles.min}>{tempMin}°</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    width: '100%',
    maxWidth: 500,
    borderWidth: 1,
    borderColor: '#D9E2EC',
  },
  day: { fontSize: 18, fontWeight: 'bold', color: '#102A43', width: 100 },
  icon: { fontSize: 32 },
  condition: { fontSize: 15, color: '#486581', flex: 1, textAlign: 'center' },
  temps: { flexDirection: 'row', gap: 10 },
  max: { fontSize: 18, fontWeight: 'bold', color: '#102A43' },
  min: { fontSize: 18, color: '#829AB1' },
});