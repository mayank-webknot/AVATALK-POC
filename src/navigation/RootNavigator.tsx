import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {CallScreen} from '../screens/CallScreen';
import {LobbyScreen} from '../screens/LobbyScreen';

export type RootStackParamList = {
  Lobby: undefined;
  Call: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => (
  <Stack.Navigator
    initialRouteName="Lobby"
    screenOptions={{
      headerShown: false,
    }}>
    <Stack.Screen name="Lobby" component={LobbyScreen} />
    <Stack.Screen name="Call" component={CallScreen} />
  </Stack.Navigator>
);

