import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { API_URL } from '../config';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'CrearProducto'>;
};

type EstadoType = 'Disponible' | 'No disponible';

const ESTADOS: EstadoType[] = ['Disponible', 'No disponible'];
const CATEGORIAS: string[] = ['Electrónica', 'Ropa', 'Alimentos', 'Hogar', 'Otro'];

export default function CrearProductoScreen({ navigation }: Props): React.JSX.Element {
  const [nombre, setNombre] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  const [precio, setPrecio] = useState<string>('');
  const [estado, setEstado] = useState<EstadoType>('Disponible');
  const [categoria, setCategoria] = useState<string>('Electrónica');
  const [foto, setFoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [showEstados, setShowEstados] = useState<boolean>(false);
  const [showCategorias, setShowCategorias] = useState<boolean>(false);

  
  const abrirCamara = async (): Promise<void> => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Se necesita acceso a la cámara para tomar fotos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets.length > 0) {
      setFoto(result.assets[0]);
    }
  };


  const abrirGaleria = async (): Promise<void> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Se necesita acceso a la galería.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets.length > 0) {
      setFoto(result.assets[0]);
    }
  };

  const mostrarOpcionesFoto = (): void => {
    Alert.alert('Fotografía del producto', 'Selecciona una opción', [
      { text: 'Cámara', onPress: abrirCamara },
      { text: 'Galería', onPress: abrirGaleria },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  // ── Guardar ──────────────────────────────────────────────────────────────────
  const guardar = async (): Promise<void> => {
    if (!nombre.trim() || !precio.trim()) {
      Alert.alert('Campos requeridos', 'El nombre y el precio son obligatorios.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('nombre', nombre);
      formData.append('descripcion', descripcion);
      formData.append('precio', precio);
      formData.append('estado', estado);
      formData.append('categoria', categoria);

      if (foto) {
        const filename = foto.uri.split('/').pop() ?? 'foto.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        
        (formData as any).append('foto', {
          uri: foto.uri,
          name: filename,
          type,
        });
      }

      await axios.post(`${API_URL}/productos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 10000,
      });

      Alert.alert(' Producto guardado', 'El producto se registró correctamente.', [
        { text: 'OK', onPress: resetForm },
      ]);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo guardar. Verifica la IP del servidor y tu conexión WiFi.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = (): void => {
    setNombre('');
    setDescripcion('');
    setPrecio('');
    setEstado('Disponible');
    setCategoria('Electrónica');
    setFoto(null);
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">

  
      <TextInput
        style={styles.input}
        placeholder="Nombre"
        value={nombre}
        onChangeText={setNombre}
        placeholderTextColor="#bbb"
      />

     
      <TextInput
        style={[styles.input, styles.inputMultiline]}
        placeholder="Descripción"
        value={descripcion}
        onChangeText={setDescripcion}
        multiline
        numberOfLines={3}
        placeholderTextColor="#bbb"
      />

      
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => { setShowEstados(!showEstados); setShowCategorias(false); }}
      >
        <Text style={styles.dropdownText}>{estado}</Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>
      {showEstados && (
        <View style={styles.dropdownMenu}>
          {ESTADOS.map((e) => (
            <TouchableOpacity
              key={e}
              style={styles.dropdownItem}
              onPress={() => { setEstado(e); setShowEstados(false); }}
            >
              <Text style={styles.dropdownItemText}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => { setShowCategorias(!showCategorias); setShowEstados(false); }}
      >
        <Text style={styles.dropdownText}>{categoria}</Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>
      {showCategorias && (
        <View style={styles.dropdownMenu}>
          {CATEGORIAS.map((c) => (
            <TouchableOpacity
              key={c}
              style={styles.dropdownItem}
              onPress={() => { setCategoria(c); setShowCategorias(false); }}
            >
              <Text style={styles.dropdownItemText}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Precio */}
      <TextInput
        style={styles.input}
        placeholder="Precio"
        value={precio}
        onChangeText={setPrecio}
        keyboardType="decimal-pad"
        placeholderTextColor="#bbb"
      />

      {/* plugin*/}
      <TouchableOpacity style={styles.fotoBox} onPress={mostrarOpcionesFoto}>
        {foto ? (
          <Image source={{ uri: foto.uri }} style={styles.fotoPreview} resizeMode="cover" />
        ) : (
          <View style={styles.fotoPlaceholder}>
            <Text style={styles.fotoIconText}>🖼</Text>
            <Text style={styles.fotoLabel}>Fotografía Item</Text>
            <Text style={styles.fotoHint}>Toca para agregar foto</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Guardar */}
      <TouchableOpacity style={styles.btnGuardar} onPress={guardar} disabled={loading}>
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnText}>Guardar</Text>}
      </TouchableOpacity>

      {/* Ir a lista */}
      <TouchableOpacity
        style={styles.btnDetalle}
        onPress={() => navigation.navigate('ListaProductos')}
      >
        <Text style={styles.btnText}>Detalle Items</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
    color: '#222',
    backgroundColor: '#f9fafb',
    fontSize: 15,
  },
  inputMultiline: {
    height: 75,
    textAlignVertical: 'top',
  },
  dropdown: {
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  dropdownText: { color: '#333', fontSize: 15 },
  arrow: { color: '#888', fontSize: 12 },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  dropdownItem: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  dropdownItemText: { color: '#333', fontSize: 15 },
  fotoBox: {
    borderWidth: 2,
    borderColor: '#f59e0b',
    borderRadius: 14,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    backgroundColor: '#fffbeb',
    overflow: 'hidden',
  },
  fotoPlaceholder: { alignItems: 'center' },
  fotoIconText: { fontSize: 44 },
  fotoLabel: { color: '#92400e', marginTop: 4, fontWeight: '600', fontSize: 14 },
  fotoHint: { color: '#b45309', fontSize: 12, marginTop: 2 },
  fotoPreview: { width: '100%', height: '100%' },
  btnGuardar: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  btnDetalle: {
    backgroundColor: '#16a34a',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
