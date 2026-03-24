export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  estado: 'Disponible' | 'No disponible';
  categoria: string;
  url_fotografia: string | null;
  created_at?: string;
}

export type RootStackParamList = {
  CrearProducto: undefined;
  ListaProductos: undefined;
  DetalleProducto: { id: number };
};
