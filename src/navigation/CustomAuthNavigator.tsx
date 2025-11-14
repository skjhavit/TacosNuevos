import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ActivityIndicator, View, StyleSheet} from 'react-native';
import {useCustomAuth} from '../contexts/CustomAuthContext';
import CustomLoginScreen from '../screens/CustomLoginScreen';
import CustomHomeScreen from '../screens/CustomHomeScreen';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const CustomAuthNavigator = () => {
  const {isAuth, loading} = useCustomAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}>
        {!isAuth ? (
          <Stack.Screen name="Login" component={CustomLoginScreen} />
        ) : (
          <Stack.Screen name="Home" component={CustomHomeScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
});

export default CustomAuthNavigator;
