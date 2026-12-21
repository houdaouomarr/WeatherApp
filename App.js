import React from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import { WeatherProvider } from './src/context/WeatherContext';

export default function App() {
  return (
    <WeatherProvider>
      <AppNavigator />
    </WeatherProvider>
  );
}
