import { View, Text, Button, StyleSheet } from 'react-native';

export default function SearchScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search City</Text>

      <Button
        title="View Casablanca Details"
        onPress={() =>
          navigation.navigate('CityDetails', { city: 'Casablanca' })
        }
      />
    </View>
  );
}