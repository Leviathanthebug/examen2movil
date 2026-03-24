import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';

import CrearProductoScreen from './screens/CrearProductoScreen';
import ListaProductosScreen from './screens/ListaProductoScreen';
import DetalleProductoScreen from './screens/DetalleProductoScreen';
import { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

export default function App(): React.JSX.Element {

  return (
    <GestureHandlerRootView style={styles.root}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="CrearProducto"
          screenOptions={{
            headerStyle: { backgroundColor: '#2563eb' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
          }}
        >
          <Stack.Screen
            name="CrearProducto"
            component={CrearProductoScreen}
            options={{ title: 'Nuevo Producto' }}
          />
          <Stack.Screen
            name="ListaProductos"
            component={ListaProductosScreen}
            options={{ title: 'Lista de Productos' }}
          />
          <Stack.Screen
            name="DetalleProducto"
            component={DetalleProductoScreen}
            options={{ title: 'Detalle del Producto' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
