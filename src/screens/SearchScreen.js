import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import SearchBar from '../components/SearchBar';
import { useWeather } from '../context/WeatherContext';
import { addCity, getCityByName } from '../database/citiesRepository';
import { getCitiesWithLatestWeather } from '../database/weatherRepository';

export default function SearchScreen({ navigation }) {
  const db = useSQLiteContext();
  const { setCity } = useWeather();
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const loadCities = useCallback(async () => {
    try {
      setError(null);
      const rows = await getCitiesWithLatestWeather(db);
      setCities(rows);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadCities();
    }, [loadCities])
  );

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const results = normalizedQuery
    ? cities.filter((city) => city.name.toLowerCase().includes(normalizedQuery))
    : cities;
  const exactCityExists = cities.some(
    (city) => city.name.toLowerCase() === normalizedQuery
  );
  const canAddCity = trimmedQuery.length > 0 && !exactCityExists;

  const handleSearch = async (text) => {
    const name = text.trim();
    setQuery(name);
    if (!name) return;

    setBusy(true);
    try {
      let city = await getCityByName(db, name);
      if (!city) {
        city = await addCity(db, { name });
        await loadCities();
      }
      setCity(city.name);
      navigation.navigate('Home');
    } catch (searchError) {
      setError(searchError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAddCity = async () => {
    if (!canAddCity) return;

    setBusy(true);
    try {
      await addCity(db, { name: trimmedQuery });
      await loadCities();
    } catch (addError) {
      setError(addError.message);
    } finally {
      setBusy(false);
    }
  };

  const openCity = (city) => {
    setCity(city.name);
    navigation.getParent()?.getParent()?.navigate('CityDetails', {
      cityId: city.cityId,
      city: city.name,
    });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Mes villes</Text>

      <SearchBar onSearch={handleSearch} onChangeText={setQuery} />

      {canAddCity ? (
        <TouchableOpacity
          style={[styles.addButton, busy && styles.disabledButton]}
          onPress={handleAddCity}
          disabled={busy}
        >
          <Text style={styles.addButtonText}>+ Ajouter « {trimmedQuery} »</Text>
        </TouchableOpacity>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator size="large" color="#102A43" />
      ) : results.length > 0 ? (
        results.map((city) => (
          <TouchableOpacity
            key={city.cityId}
            style={styles.item}
            onPress={() => openCity(city)}
          >
            <View style={styles.itemInfo}>
              <Text style={styles.cityName}>{city.name}</Text>
              <Text style={styles.meta}>
                {city.weatherId != null
                  ? `${city.weatherRecordsCount} relevé${
                      city.weatherRecordsCount > 1 ? 's' : ''
                    } · ${Math.round(city.temperature)}°C · ${
                      city.condition ?? 'N/A'
                    }`
                  : 'Aucun relevé météo'}
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))
      ) : (
        <Text style={styles.empty}>Aucune ville enregistrée</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0F7FF' },
  content: { alignItems: 'center', padding: 16 },
  title: { fontSize: 25, fontWeight: 'bold', color: '#102A43', marginBottom: 20 },
  addButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 14,
    width: '100%',
    maxWidth: 500,
    alignItems: 'center',
  },
  disabledButton: { opacity: 0.6 },
  addButtonText: { color: 'white', fontWeight: '600', fontSize: 15 },
  error: {
    fontSize: 14,
    color: '#B42318',
    textAlign: 'center',
    marginBottom: 12,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    padding: 16,
    marginBottom: 10,
    width: '100%',
    maxWidth: 500,
  },
  itemInfo: { flex: 1, paddingRight: 10 },
  cityName: { fontSize: 18, color: '#102A43', fontWeight: '600' },
  meta: { fontSize: 13, color: '#486581', marginTop: 4 },
  arrow: { fontSize: 24, color: '#829AB1' },
  empty: { fontSize: 16, color: '#486581', marginTop: 20 },
});
