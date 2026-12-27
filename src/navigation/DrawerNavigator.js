
import React from 'react';
import { Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TabNavigator from './TabNavigator';
import Sidebar from '../components/SideBar';

const Drawer = createDrawerNavigator();

export default function DrawerNavigator() {
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;

  return (
    <Drawer.Navigator
      drawerContent={(props) => <Sidebar {...props} />}
      screenOptions={({ navigation }) => ({
        drawerType: isLargeScreen ? 'permanent' : 'slide',
        drawerStyle: {
          width: 250,
          backgroundColor: '#102A43',
        },
        headerShown: !isLargeScreen,
        headerTitle: '',
        headerStyle: { backgroundColor: '#F0F7FF' },
        headerShadowVisible: false,
        headerLeft: () => (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Ouvrir ou fermer le menu"
            onPress={() => navigation.toggleDrawer()}
            style={{ paddingHorizontal: 16, paddingVertical: 8 }}
          >
            <Text style={{ color: '#102A43', fontSize: 24 }}>☰</Text>
          </TouchableOpacity>
        ),
        swipeEnabled: !isLargeScreen,
      })}
    >
      <Drawer.Screen
        name="Main"
        component={TabNavigator}
      />
    </Drawer.Navigator>
  );
}
