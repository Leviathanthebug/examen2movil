import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import axios from 'axios';
import { Producto, RootStackParamList } from '../types';
import { API_URL } from '../config';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'DetalleProducto'>;
  route: RouteProp<RootStackParamList, 'DetalleProducto'>;
};

interface InfoRowProps {
  icon: string;
  label: string;
  value: string | null | undefined;
}

function InfoRow({ icon, label, value }: InfoRowProps): React.JSX.Element {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.icon}>{icon}</Text>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value || '—'}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#f3f4f6',
  },
  icon: { fontSize: 16, marginRight: 8, marginTop: 1 },
  label: { fontWeight: '700', color: '#555', width: 100, fontSize: 14 },
  value: { color: '#222', flex: 1, fontSize: 14 },
});


export default function DetalleProductoScreen({ route, navigation }: Props): React.JSX.Element {
  const { id } = route.params;
  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    cargarDetalle();
  }, []);

  const cargarDetalle = async (): Promise<void> => {
    try {
      const { data } = await axios.get<Producto>(`${API_URL}/productos/${id}`, { timeout: 8000 });
      setProducto(data);
    } catch {
      Alert.alert('Error', 'No se pudo cargar el detalle del producto.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const confirmarEliminar = (): void => {
    Alert.alert(
      'Eliminar producto',
      `¿Estás seguro de eliminar "${producto?.nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/items/${id}`, { timeout: 8000 });
              Alert.alert(' Eliminado', 'El producto fue eliminado correctamente.', [
                { text: 'OK', onPress: () => navigation.navigate('ListaProductos') },
              ]);
            } catch {
              Alert.alert('Error', 'No se pudo eliminar el producto.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Cargando detalle...</Text>
      </View>
    );
  }

  if (!producto) return <View />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Detalle</Text>
      <Text style={styles.subtitle}>Ver detalle del item</Text>

      <View style={styles.fotoBox}>
        {producto.url_fotografia ? (
          <Image
            source={{ uri: producto.url_fotografia }}
            style={styles.foto}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.fotoPlaceholder}>
            <Text style={styles.fotoIcon}>🖼</Text>
            <Text style={styles.fotoNoFoto}>Sin fotografía</Text>
          </View>
        )}
      </View>

      <View style={[
        styles.badge,
        producto.estado === 'Disponible' ? styles.badgeVerde : styles.badgeRojo,
      ]}>
        <Text style={[
          styles.badgeText,
          { color: producto.estado === 'Disponible' ? '#166534' : '#991b1b' },
        ]}>
          {producto.estado}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <InfoRow icon="" label="Nombre"      value={producto.nombre} />
        <InfoRow icon="" label="Descripción" value={producto.descripcion} />
        <InfoRow icon="" label="Precio"      value={`$${parseFloat(String(producto.precio)).toFixed(2)}`} />
        <InfoRow icon="" label="Categoría"   value={producto.categoria} />
      </View>

      <TouchableOpacity style={styles.btnEliminar} onPress={confirmarEliminar}>
        <Text style={styles.btnEliminarText}>Eliminar</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#888', marginTop: 10, fontSize: 14 },
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24, alignItems: 'center' },
  title: { fontSize: 30, fontWeight: 'bold', color: '#111', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 20 },
  fotoBox: {
    width: 180,
    height: 180,
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: '#f59e0b',
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#fffbeb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  foto: { width: '100%', height: '100%' },
  fotoPlaceholder: { alignItems: 'center' },
  fotoIcon: { fontSize: 64 },
  fotoNoFoto: { color: '#b45309', marginTop: 6, fontWeight: '600' },
  badge: {
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 20,
  },
  badgeVerde: { backgroundColor: '#dcfce7' },
  badgeRojo: { backgroundColor: '#fee2e2' },
  badgeText: { fontWeight: '700', fontSize: 13 },
  infoCard: {
    width: '100%',
    backgroundColor: '#f9fafb',
    borderRadius: 14,
    padding: 16,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  btnEliminar: {
    backgroundColor: '#ef4444',
    borderRadius: 10,
    paddingHorizontal: 50,
    paddingVertical: 14,
  },
  btnEliminarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});