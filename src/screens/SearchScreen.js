import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import SearchBar from '../components/SearchBar';
import { mockCities } from '../data/mockWeather';
import { useWeather } from '../context/WeatherContext';

export default function SearchScreen({ navigation }) {
  const { setCity } = useWeather();
  // query : le texte recherché (vide au départ = toutes les villes)
  const [query, setQuery] = useState('');

  // filter() garde seulement les villes qui contiennent le texte tapé
  const results = mockCities.filter((city) =>
    city.toLowerCase().includes(query.trim().toLowerCase())
  );

  // Recherche libre : on met à jour la ville dans le contexte puis on affiche Home
  const handleSearch = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCity(trimmed);
    navigation.navigate('Home');
  };

  // Navigation de Houda vers l'écran CityDetails (on remonte de 2 niveaux)
  const openCity = (city) => {
    setCity(city);
    navigation.getParent()?.getParent()?.navigate('CityDetails', { city });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Rechercher une ville</Text>

      <SearchBar onSearch={handleSearch} />

      {/* Rendu conditionnel : liste OU message "aucune ville" */}
      {results.length > 0 ? (
        results.map((city) => (
          <TouchableOpacity key={city} style={styles.item} onPress={() => openCity(city)}>
            <Text style={styles.cityName}>{city}</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))
      ) : (
        <Text style={styles.empty}>Aucune ville trouvée</Text>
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
  cityName: { fontSize: 18, color: '#102A43', fontWeight: '600' },
  arrow: { fontSize: 24, color: '#829AB1' },
  empty: { fontSize: 16, color: '#486581', marginTop: 20 },
});
