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
import { getFavoriteCities, removeFavorite } from '../database/favoritesRepository';
import { getCitiesWithLatestWeather } from '../database/weatherRepository';

export default function FavoritesScreen({ navigation }) {
  const db = useSQLiteContext();
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFavorites = useCallback(async () => {
    try {
      setError(null);
      const [favorites, citiesWithWeather] = await Promise.all([
        getFavoriteCities(db),
        getCitiesWithLatestWeather(db),
      ]);
      const favoriteIds = new Set(favorites.map((city) => city.id));
      setCities(citiesWithWeather.filter((city) => favoriteIds.has(city.cityId)));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  const handleRemoveFavorite = async (cityId) => {
    try {
      setError(null);
      await removeFavorite(db, cityId);
      setCities((current) => current.filter((city) => city.cityId !== cityId));
    } catch (removeError) {
      setError(removeError.message);
    }
  };

  const openCity = (city) => {
    navigation.getParent()?.getParent()?.navigate('CityDetails', {
      cityId: city.cityId,
      city: city.name,
    });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Mes villes favorites</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#102A43" />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : cities.length === 0 ? (
        <Text style={styles.empty}>Aucune ville favorite. Ajoute-en depuis « Mes villes ».</Text>
      ) : (
        cities.map((city) => (
          <View key={city.cityId} style={styles.item}>
            <TouchableOpacity style={styles.cityInfo} onPress={() => openCity(city)}>
              <Text style={styles.cityName}>{city.name}</Text>
              <Text style={styles.meta}>
                {city.weatherId != null
                  ? `${city.weatherRecordsCount} relevé${
                      city.weatherRecordsCount > 1 ? 's' : ''
                    } · ${Math.round(city.temperature)}°C · ${city.condition ?? 'N/A'}`
                  : 'Aucun relevé météo'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.removeButton}
              accessibilityRole="button"
              accessibilityLabel={`Retirer ${city.name} des favoris`}
              onPress={() => handleRemoveFavorite(city.cityId)}
            >
              <Text style={styles.removeText}>Retirer</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0F7FF' },
  content: { alignItems: 'center', padding: 16 },
  title: { fontSize: 25, fontWeight: 'bold', color: '#102A43', marginBottom: 20 },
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
  cityInfo: { flex: 1, paddingRight: 10 },
  cityName: { fontSize: 18, color: '#102A43', fontWeight: '600' },
  meta: { fontSize: 13, color: '#486581', marginTop: 4 },
  removeButton: {
    backgroundColor: '#FDECEC',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  removeText: { color: '#B42318', fontWeight: '600' },
  empty: { fontSize: 16, color: '#486581', marginTop: 20, textAlign: 'center' },
  error: { fontSize: 14, color: '#B42318', textAlign: 'center', marginBottom: 12 },
});
