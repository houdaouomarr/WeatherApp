import { View, Text, StyleSheet } from 'react-native';

export default function CityDetailsScreen({ route }) {
  const { city } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>City Details</Text>
      <Text>{city}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
});