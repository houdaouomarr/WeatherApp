import { createNativeStackNavigator } from '@react-navigation/native-stack';

import DrawerNavigator from './DrawerNavigator';
import CityDetailsScreen from '../screens/CityDetailsScreen';

const Stack = createNativeStackNavigator();

export default function StackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Main"
        component={DrawerNavigator}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CityDetails"
        component={CityDetailsScreen}
        options={{ title: 'City Details' }}
      />
    </Stack.Navigator>
  );
}