/**
 * POCApp - Okta Authentication Demo
 * React Native app with custom in-app authentication
 *
 * @format
 */

import React from 'react';
import {StatusBar, useColorScheme} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {CustomAuthProvider} from './src/contexts/CustomAuthContext';
import CustomAuthNavigator from './src/navigation/CustomAuthNavigator';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <CustomAuthProvider>
        <CustomAuthNavigator />
      </CustomAuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
