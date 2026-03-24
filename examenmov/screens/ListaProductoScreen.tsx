import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  ListRenderItemInfo,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import { Producto, RootStackParamList } from '../types';
import { API_URL } from '../config';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'ListaProductos'>;
};

export default function ListaProductosScreen({ navigation }: Props): React.JSX.Element {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const cargarProductos = async (isRefresh: boolean = false): Promise<void> => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    try {
      const { data } = await axios.get<Producto[]>(`${API_URL}/productos`, { timeout: 8000 });
      setProductos(data);
    } catch {
      Alert.alert('Error', 'No se pudo cargar la lista.\nVerifica que el servidor esté activo y la IP sea correcta.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarProductos();
    }, [])
  );

  const renderItem = ({ item, index }: ListRenderItemInfo<Producto>): React.JSX.Element => (
    <View style={[styles.row, index % 2 === 0 && styles.rowAlt]}>
      <Text style={styles.cellNombre} numberOfLines={1}>{item.nombre}</Text>
      <Text style={styles.cellPrecio}>${parseFloat(String(item.precio)).toFixed(2)}</Text>
      <Text style={styles.cellDesc} numberOfLines={1}>{item.descripcion || '—'}</Text>
      <TouchableOpacity
        style={styles.btnVer}
        onPress={() => navigation.navigate('DetalleProducto', { id: item.id })}
      >
        <Text style={styles.btnVerText}>Ver</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Nombre</Text>
        <Text style={styles.headerCell}>Precio</Text>
        <Text style={[styles.headerCell, { flex: 1.5 }]}>Descripción</Text>
        <Text style={{ width: 50, color: '#fff', fontWeight: 'bold' }}> </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 40 }} />
      ) : (
        <FlatList<Producto>
          data={productos}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => cargarProductos(true)}
              colors={['#2563eb']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyIcon}></Text>
              <Text style={styles.emptyText}>No hay productos registrados</Text>
              <Text style={styles.emptyHint}>Desliza hacia abajo para actualizar</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={styles.btnNuevo}
        onPress={() => navigation.navigate('CrearProducto')}
      >
        <Text style={styles.btnNuevoText}>+ Agregar Producto</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  headerCell: {
    flex: 1,
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
  },
  rowAlt: { backgroundColor: '#f9fafb' },
  cellNombre: { flex: 1.2, color: '#222', fontSize: 13, fontWeight: '600' },
  cellPrecio: { flex: 1, color: '#16a34a', fontSize: 13, fontWeight: '600' },
  cellDesc: { flex: 1.5, color: '#666', fontSize: 12 },
  btnVer: {
    width: 46,
    backgroundColor: '#16a34a',
    borderRadius: 7,
    paddingVertical: 5,
    alignItems: 'center',
  },
  btnVerText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  emptyBox: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 50, marginBottom: 10 },
  emptyText: { color: '#555', fontSize: 16, fontWeight: '600' },
  emptyHint: { color: '#aaa', fontSize: 13, marginTop: 4 },
  btnNuevo: {
    backgroundColor: '#2563eb',
    margin: 16,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnNuevoText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
