import React from 'react';
import { SQLiteProvider } from 'expo-sqlite';
import AppNavigator from './src/navigation/AppNavigator';
import { WeatherProvider } from './src/context/WeatherContext';
import { DATABASE_NAME, initializeDatabase } from './src/database/schema';

export default function App() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initializeDatabase}>
      <WeatherProvider>
        <AppNavigator />
      </WeatherProvider>
    </SQLiteProvider>
  );
}
