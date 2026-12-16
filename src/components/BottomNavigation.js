 
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

const pages = ['Home', 'Forecast', 'Search', 'About'];

export default function BottomNavigation({ navigation }) {
  return (
    <View style={{
      flexDirection: 'row',
      justifyContent: 'space-around',
      padding: 15,
      backgroundColor: '#eeeeee'
    }}>
      {pages.map((page) => (
        <TouchableOpacity
          key={page}
          onPress={() => navigation.navigate(page)}
        >
          <Text>{page}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
