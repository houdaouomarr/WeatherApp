import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Un emoji pour chaque condition météo
const icons = {
  'Ensoleillé': '☀️',
  'Nuageux': '☁️',
  'Pluie': '🌧️',
  'Neige': '❄️',
  'Orage': '⛈️',
};

// Les PROPS : les valeurs reçues depuis l'écran qui utilise la carte
export default function WeatherCard({ city, temperature, humidity, windSpeed, condition }) {
  return (
    <View style={styles.card}>
      <Text style={styles.city}>{city}</Text>
      <Text style={styles.icon}>{icons[condition] || '🌡️'}</Text>
      <Text style={styles.temp}>{temperature}°C</Text>
      <Text style={styles.condition}>{condition}</Text>

      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.label}>Humidité</Text>
          <Text style={styles.value}>{humidity}%</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.label}>Vent</Text>
          <Text style={styles.value}>{windSpeed} km/h</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#102A43',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  city: { fontSize: 22, fontWeight: 'bold', color: 'white' },
  icon: { fontSize: 64, marginVertical: 8 },
  temp: { fontSize: 48, fontWeight: 'bold', color: 'white' },
  condition: { fontSize: 18, color: '#BCCCDC', marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-around', width: '100%' },
  info: { alignItems: 'center' },
  label: { color: '#9FB3C8', fontSize: 14 },
  value: { color: 'white', fontSize: 18, fontWeight: '600' },
});