import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';

const members = [
  'Houda Ouomar',
  'Hiba Rafii',
  'Adam Berrada',
  'Hafssa Derouich',
  'Douae Bouzghi',
];

export default function AboutScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>À propos</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>WeatherApp</Text>
        <Text style={styles.text}>
          Une application météo qui permet de consulter les conditions
          actuelles d'une ville, de rechercher une ville et de voir les
          prévisions des prochains jours.
        </Text>
        <Text style={styles.text}>Technologies : React Native, Expo, JavaScript.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>L'équipe</Text>
        {members.map((name) => (
          <Text key={name} style={styles.member}>• {name}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F0F7FF' },
  content: { alignItems: 'center', padding: 16 },
  title: { fontSize: 25, fontWeight: 'bold', color: '#102A43', marginBottom: 20 },
  card: {
    backgroundColor: 'white',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    padding: 20,
    marginBottom: 16,
    width: '100%',
    maxWidth: 500,
  },
  heading: { fontSize: 20, fontWeight: 'bold', color: '#102A43', marginBottom: 10 },
  text: { fontSize: 16, color: '#486581', marginBottom: 8, lineHeight: 22 },
  member: { fontSize: 16, color: '#102A43', marginBottom: 6 },
});