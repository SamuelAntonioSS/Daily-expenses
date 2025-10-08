import { API_URL } from '../constants/config';
import { storage } from '../utils/storage';

// Función helper para hacer peticiones
const fetchWithAuth = async (endpoint, options = {}) => {
  try {
    // Obtener token
    const token = await storage.getToken();

    // Configurar headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Agregar token si existe
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    // Hacer la petición
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // Parsear respuesta
    const data = await response.json();

    // Manejar errores
    if (!response.ok) {
      // Si es 401, limpiar storage (token expirado)
      if (response.status === 401) {
        await storage.clear();
      }
      throw data;
    }

    return data;
  } catch (error) {
    // Manejar errores de red
    if (error.message === 'Network request failed' || error.message === 'Failed to fetch') {
      throw { message: 'No se pudo conectar con el servidor. Verifica tu conexión.' };
    }
    throw error;
  }
};

// Métodos HTTP
export const api = {
  get: (endpoint) => fetchWithAuth(endpoint, { method: 'GET' }),
  
  post: (endpoint, body) => fetchWithAuth(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
  }),
  
  put: (endpoint, body) => fetchWithAuth(endpoint, {
    method: 'PUT',
    body: JSON.stringify(body),
  }),
  
  delete: (endpoint) => fetchWithAuth(endpoint, { method: 'DELETE' }),
};

export default api;