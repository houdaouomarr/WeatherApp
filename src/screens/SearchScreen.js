import React from 'react';
import { View, Text, Button } from 'react-native';

export default function SearchScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Search for a city</Text>

      <Button
        title="View Casablanca Details"
        onPress={() =>
          navigation.getParent()?.getParent()?.navigate('CityDetails', {
            city: 'Casablanca',
          })
        }
      />
    </View>
  );
}