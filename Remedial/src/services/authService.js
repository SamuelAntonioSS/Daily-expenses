import api from './api';
import { storage } from '../utils/storage';

export const authService = {
  // Registrar usuario
  async register(data) {
    try {
      const response = await api.post('/auth/register', data);
      if (response.token) {
        await storage.saveToken(response.token);
        await storage.saveUser(response.user);
      }
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Iniciar sesión
  async login(data) {
    try {
      const response = await api.post('/auth/login', data);
      if (response.token) {
        await storage.saveToken(response.token);
        await storage.saveUser(response.user);
      }
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Verificar token
  async verifyToken() {
    try {
      const response = await api.get('/auth/verify');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Cerrar sesión
  async logout() {
    try {
      await storage.clear();
    } catch (error) {
      throw error;
    }
  },

  // Obtener datos del usuario almacenado
  async getCurrentUser() {
    try {
      return await storage.getUser();
    } catch (error) {
      return null;
    }
  },
};