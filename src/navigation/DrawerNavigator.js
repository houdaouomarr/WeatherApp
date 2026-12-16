
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TabNavigator from './TabNavigator';
import Sidebar from '../components/SideBar';

const Drawer = createDrawerNavigator();

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <Sidebar {...props} />}
      screenOptions={{
        drawerType: 'permanent',
        drawerStyle: {
          width: 250,
          backgroundColor: '#102A43',
        },
        headerShown: false,
        swipeEnabled: false,
      }}
    >
      <Drawer.Screen
        name="Main"
        component={TabNavigator}
      />
    </Drawer.Navigator>
  );
}
