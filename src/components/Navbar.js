
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export default function Navbar({ navigation, title }) {
  return (
    <View style={{
      height: 60,
      backgroundColor: '#2196F3',
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 15
    }}>
      <TouchableOpacity onPress={() => navigation.openDrawer()}>
        <Text style={{ color: 'white', fontSize: 24 }}>☰</Text>
      </TouchableOpacity>

      <Text style={{
        color: 'white',
        fontSize: 20,
        marginLeft: 20
      }}>
        {title}
      </Text>
    </View>
  );
}
