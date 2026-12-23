import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';

// onSearch : fonction reçue en prop, appelée quand on tape sur le bouton
export default function SearchBar({ onSearch, onChangeText }) {
  // useState : mémorise ce que l'utilisateur tape
  const [text, setText] = useState('');

  const handleChangeText = (value) => {
    setText(value);
    if (onChangeText) onChangeText(value);
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Rechercher une ville..."
        value={text}
        onChangeText={handleChangeText}          // chaque lettre tapée met à jour text
        onSubmitEditing={() => onSearch(text)}  // touche Entrée
      />
      <TouchableOpacity style={styles.button} onPress={() => onSearch(text)}>
        <Text style={styles.buttonText}>Rechercher</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 500,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D9E2EC',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: '#102A43',
  },
  button: {
    backgroundColor: '#102A43',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginLeft: 8,
  },
  buttonText: { color: 'white', fontWeight: '600' },
});