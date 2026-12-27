
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';

const pages = [
  { name: 'Home', icon: '⌂' },
  { name: 'Forecast', icon: '☀' },
  { name: 'Search', icon: '⌕' },
  { name: 'Favorites', icon: '★' },
  { name: 'About', icon: 'ⓘ' },
];

export default function Sidebar({ navigation, state }) {
  const currentMainState = state?.routes?.[state.index]?.state;
  const currentPage = currentMainState?.routes?.[currentMainState.index]?.name;

  return (
    <DrawerContentScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>☀ WeatherApp</Text>
        <Text style={styles.subtitle}>Your weather companion</Text>
      </View>

      <Text style={styles.section}>MENU</Text>

      {pages.map((page) => (
        <TouchableOpacity
          key={page.name}
          style={[
            styles.item,
            currentPage === page.name
              ? styles.activeItem
              : null
          ]}
          onPress={() => {
            navigation.navigate('Main', {
              screen: page.name,
            });
            navigation.closeDrawer();
          }}
        >
          <Text style={styles.icon}>{page.icon}</Text>
          <Text style={styles.itemText}>{page.name}</Text>
        </TouchableOpacity>
      ))}

      <View style={styles.footer}>
        <Text style={styles.footerText}>WeatherApp</Text>
        <Text style={styles.version}>Version 1.0</Text>
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#102A43',
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  logoContainer: {
    marginTop: 20,
    marginBottom: 45,
  },
  logo: {
    color: 'white',
    fontSize: 23,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#9FB3C8',
    marginTop: 8,
    fontSize: 12,
  },
  section: {
    color: '#829AB1',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
  activeItem: {
    backgroundColor: '#2196F3',
  },
  icon: {
    color: 'white',
    fontSize: 21,
    width: 35,
  },
  itemText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '500',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 30,
  },
  footerText: {
    color: 'white',
    fontWeight: 'bold',
  },
  version: {
    color: '#829AB1',
    marginTop: 5,
    fontSize: 11,
  },
});
