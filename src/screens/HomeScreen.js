import React from 'react';
import { View, StyleSheet } from 'react-native';
import WeatherCard from '../components/WeatherCard';
import { mockCurrent } from '../data/mockWeather';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <WeatherCard
        city={mockCurrent.city}
        temperature={mockCurrent.temperature}
        humidity={mockCurrent.humidity}
        windSpeed={mockCurrent.windSpeed}
        condition={mockCurrent.condition}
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
});