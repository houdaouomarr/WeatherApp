import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { addCity, deleteCity, getCityByName } from '../database/citiesRepository';
import {
  addFavorite,
  removeFavorite,
  getFavoriteCities,
} from '../database/favoritesRepository';
import {
  addWeatherRecord,
  getCitiesWithLatestWeather,
} from '../database/weatherRepository';
import { fetchCoordinates, getWeather } from '../api/weatherApi';

export default function SearchScreen({ navigation }) {
  const db = useSQLiteContext();
  const { city: selectedCity, setCity } = useWeather();
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [favoriteCityIds, setFavoriteCityIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const loadCities = useCallback(async () => {
    try {
      setError(null);
      const [rows, favorites] = await Promise.all([
        getCitiesWithLatestWeather(db),
        getFavoriteCities(db),
      ]);
      setCities(rows);
      setFavoriteCityIds(favorites.map((city) => city.id));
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

  const saveCityAndWeather = async (found) => {
    // Fetch weather first so a failed API request does not leave a city with no record.
    const weather = await getWeather(found.name);
    const city =
      (await getCityByName(db, found.name)) ?? (await addCity(db, found));
    await addWeatherRecord(db, {
      cityId: city.id,
      temperature: weather.current.temperature,
      humidity: weather.current.humidity,
      windSpeed: weather.current.windSpeed,
      condition: weather.current.condition,
    });
    await loadCities();
    return city;
  };

  const refreshCityWeather = async (city) => {
    const weather = await getWeather(city.name);
    await addWeatherRecord(db, {
      cityId: city.id,
      temperature: weather.current.temperature,
      humidity: weather.current.humidity,
      windSpeed: weather.current.windSpeed,
      condition: weather.current.condition,
    });
    await loadCities();
  };

  const runBusyAction = async (action) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteCity = (city) => {
    Alert.alert(
      'Supprimer la ville ?',
      `« ${city.name} » et ses relevés météo seront supprimés.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () =>
            runBusyAction(async () => {
              await deleteCity(db, city.id);
              if (selectedCity === city.name) setCity('Casablanca');
              await loadCities();
            }),
        },
      ]
    );
  };

  const showSavedCityActions = (city) => {
    Alert.alert(
      city.weatherId == null ? 'Aucun relevé météo' : 'Ville déjà enregistrée',
      city.weatherId == null
        ? `« ${city.name} » existe déjà. Récupérer sa météo maintenant ?`
        : `« ${city.name} » est déjà dans ta liste. Que veux-tu faire ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Récupérer météo',
          onPress: () => runBusyAction(() => refreshCityWeather(city)),
        },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => confirmDeleteCity(city),
        },
      ]
    );
  };

  const handleSearch = async (text) => {
    const name = text.trim();
    setQuery(name);
    if (!name) return;

    await runBusyAction(async () => {
      const existing = await getCityByName(db, name);
      if (existing) {
        showSavedCityActions(existing);
        return;
      }

      const found = await fetchCoordinates(name);
      const canonicalCity = await getCityByName(db, found.name);
      if (canonicalCity) {
        showSavedCityActions(canonicalCity);
        return;
      }

      Alert.alert(
        'Ville trouvée',
        `« ${found.name} » est valide. Veux-tu l’enregistrer et récupérer sa météo ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Enregistrer + météo',
            onPress: () => runBusyAction(() => saveCityAndWeather(found)),
          },
        ]
      );
    });
  };

  const handleAddCity = async () => {
    if (!canAddCity) return;

    await runBusyAction(async () => {
      const found = await fetchCoordinates(trimmedQuery);
      await saveCityAndWeather(found);
    });
  };

  const toggleFavorite = async (cityId) => {
    const isFavorite = favoriteCityIds.includes(cityId);
    try {
      setError(null);
      if (isFavorite) {
        await removeFavorite(db, cityId);
        setFavoriteCityIds((current) => current.filter((id) => id !== cityId));
      } else {
        await addFavorite(db, cityId);
        setFavoriteCityIds((current) => [...current, cityId]);
      }
    } catch (favoriteError) {
      setError(favoriteError.message);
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
        results.map((city) => {
          const favorite = favoriteCityIds.includes(city.cityId);
          return (
            <View key={city.cityId} style={styles.item}>
              <TouchableOpacity
                style={styles.itemInfo}
                onPress={() => openCity(city)}
              >
                <View style={styles.cityText}>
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
              <TouchableOpacity
                style={styles.favoriteButton}
                accessibilityRole="button"
                accessibilityLabel={
                  favorite ? `Retirer ${city.name} des favoris` : `Ajouter ${city.name} aux favoris`
                }
                onPress={() => toggleFavorite(city.cityId)}
              >
                <Text style={[styles.favoriteIcon, favorite && styles.favoriteActive]}>
                  {favorite ? '★' : '☆'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })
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
  itemInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingRight: 10 },
  cityText: { flex: 1 },
  cityName: { fontSize: 18, color: '#102A43', fontWeight: '600' },
  meta: { fontSize: 13, color: '#486581', marginTop: 4 },
  arrow: { fontSize: 24, color: '#829AB1' },
  favoriteButton: { padding: 6, marginLeft: 8 },
  favoriteIcon: { fontSize: 26, color: '#829AB1' },
  favoriteActive: { color: '#E0A100' },
  empty: { fontSize: 16, color: '#486581', marginTop: 20 },
});
