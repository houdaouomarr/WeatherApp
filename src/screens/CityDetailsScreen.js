import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import {
  deleteCity,
  getCityById,
  getCityByName,
  updateCity,
} from '../database/citiesRepository';
import {
  addWeatherRecord,
  getCityWithWeatherHistory,
} from '../database/weatherRepository';
import { getWeather } from '../api/weatherApi';

export default function CityDetailsScreen({ route, navigation }) {
  const db = useSQLiteContext();
  const { cityId, city: initialCityName } = route.params ?? {};
  const [cityData, setCityData] = useState(null);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({ name: '', country: '' });
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCity = useCallback(async () => {
    try {
      setError(null);
      const found =
        cityId != null
          ? await getCityById(db, cityId)
          : initialCityName
          ? await getCityByName(db, initialCityName)
          : null;

      if (!found) {
        setCityData(null);
        setHistory([]);
        setError('Ville introuvable');
        return;
      }

      setCityData(found);
      setForm({ name: found.name, country: found.country ?? '' });
      const rows = await getCityWithWeatherHistory(db, found.id);
      setHistory(rows);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [db, cityId, initialCityName]);

  useFocusEffect(
    useCallback(() => {
      loadCity();
    }, [loadCity])
  );

  const handleSave = async () => {
    if (!cityData) return;

    setSaving(true);
    try {
      setError(null);
      const updated = await updateCity(db, cityData.id, {
        name: form.name,
        country: form.country,
      });
      setCityData(updated);
      setForm({ name: updated.name, country: updated.country ?? '' });
      setEditing(false);
      await loadCity();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!cityData) return;

    setSaving(true);
    try {
      setError(null);
      await deleteCity(db, cityData.id);
      navigation.goBack();
    } catch (deleteError) {
      setError(deleteError.message);
      setSaving(false);
    }
  };

  const handleFetchWeather = async () => {
    if (!cityData) return;

    setSaving(true);
    setError(null);
    try {
      const weather = await getWeather(cityData.name);
      await addWeatherRecord(db, {
        cityId: cityData.id,
        temperature: weather.current.temperature,
        humidity: weather.current.humidity,
        windSpeed: weather.current.windSpeed,
        condition: weather.current.condition,
      });
      await loadCity();
    } catch (weatherError) {
      setError(weatherError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#102A43" />
      </View>
    );
  }

  if (!cityData) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error ?? 'Ville introuvable'}</Text>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.secondaryButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{cityData.name}</Text>
      {cityData.country ? <Text style={styles.subtitle}>{cityData.country}</Text> : null}
      {cityData.latitude != null && cityData.longitude != null ? (
        <Text style={styles.coordinates}>
          {cityData.latitude.toFixed(4)}, {cityData.longitude.toFixed(4)}
        </Text>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {editing ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Modifier la ville</Text>
          <TextInput
            style={styles.input}
            placeholder="Nom de la ville"
            placeholderTextColor="#829AB1"
            value={form.name}
            onChangeText={(value) => setForm((prev) => ({ ...prev, name: value }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Pays"
            placeholderTextColor="#829AB1"
            value={form.country}
            onChangeText={(value) => setForm((prev) => ({ ...prev, country: value }))}
          />
          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.primaryButton, saving && styles.disabledButton]}
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.primaryButtonText}>
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => {
                setEditing(false);
                setError(null);
                setForm({ name: cityData.name, country: cityData.country ?? '' });
              }}
              disabled={saving}
            >
              <Text style={styles.secondaryButtonText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity style={styles.primaryButton} onPress={() => setEditing(true)}>
          <Text style={styles.primaryButtonText}>Modifier la ville</Text>
        </TouchableOpacity>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Historique météo ({history.length})
        </Text>
        {history.length === 0 ? (
          <Text style={styles.empty}>Aucun relevé pour cette ville.</Text>
        ) : (
          history.map((record) => (
            <View key={record.weatherId} style={styles.record}>
              <Text style={styles.recordMain}>
                {Math.round(record.temperature)}°C · {record.condition ?? 'N/A'}
              </Text>
              <Text style={styles.recordMeta}>
                Humidité : {record.humidity ?? 'N/A'}% · Vent :{' '}
                {record.windSpeed ?? 'N/A'} km/h
              </Text>
              <Text style={styles.recordDate}>{record.recordedAt}</Text>
            </View>
          ))
        )}
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, saving && styles.disabledButton]}
        onPress={handleFetchWeather}
        disabled={saving}
      >
        <Text style={styles.primaryButtonText}>
          {saving
            ? 'Récupération...'
            : history.length === 0
            ? 'Récupérer la météo'
            : 'Actualiser la météo'}
        </Text>
      </TouchableOpacity>

      {confirmDelete ? (
        <View style={styles.card}>
          <Text style={styles.confirmText}>
            Supprimer {cityData.name} et ses {history.length} relevé
            {history.length > 1 ? 's' : ''} ?
          </Text>
          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.deleteButton, saving && styles.disabledButton]}
              onPress={handleDelete}
              disabled={saving}
            >
              <Text style={styles.deleteButtonText}>Confirmer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setConfirmDelete(false)}
              disabled={saving}
            >
              <Text style={styles.secondaryButtonText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => setConfirmDelete(true)}
        >
          <Text style={styles.deleteButtonText}>Supprimer la ville</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0F7FF' },
  content: { alignItems: 'center', padding: 16 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F7FF',
    padding: 16,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#102A43' },
  subtitle: { fontSize: 16, color: '#486581', marginTop: 4 },
  coordinates: { fontSize: 14, color: '#829AB1', marginTop: 4, marginBottom: 12 },
  card: {
    backgroundColor: 'white',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    padding: 16,
    marginTop: 14,
    width: '100%',
    maxWidth: 500,
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#102A43', marginBottom: 10 },
  input: {
    backgroundColor: '#F0F7FF',
    borderWidth: 1,
    borderColor: '#D9E2EC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 16,
    color: '#102A43',
    marginBottom: 10,
  },
  row: { flexDirection: 'row', gap: 10, marginTop: 4 },
  primaryButton: {
    backgroundColor: '#102A43',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 14,
    alignItems: 'center',
  },
  primaryButtonText: { color: 'white', fontWeight: '600', fontSize: 15 },
  secondaryButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#102A43',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 14,
    alignItems: 'center',
  },
  secondaryButtonText: { color: '#102A43', fontWeight: '600', fontSize: 15 },
  deleteButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#B42318',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 14,
    alignItems: 'center',
    width: '100%',
    maxWidth: 500,
  },
  deleteButtonText: { color: '#B42318', fontWeight: '600', fontSize: 15 },
  disabledButton: { opacity: 0.6 },
  confirmText: { fontSize: 15, color: '#102A43', lineHeight: 21 },
  record: {
    borderTopWidth: 1,
    borderTopColor: '#E4E7EB',
    paddingVertical: 10,
  },
  recordMain: { fontSize: 16, fontWeight: '600', color: '#102A43' },
  recordMeta: { fontSize: 13, color: '#486581', marginTop: 3 },
  recordDate: { fontSize: 12, color: '#829AB1', marginTop: 3 },
  empty: { fontSize: 15, color: '#486581' },
  error: { fontSize: 14, color: '#B42318', textAlign: 'center', marginTop: 10 },
});
