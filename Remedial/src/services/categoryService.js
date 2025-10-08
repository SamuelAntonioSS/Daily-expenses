import api from './api';

export const categoryService = {
  // Obtener todas las categorías
  async getCategories(type = '') {
    try {
      const endpoint = type ? `/categories?type=${type}` : '/categories';
      const response = await api.get(endpoint);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Obtener una categoría por ID
  async getCategoryById(id) {
    try {
      const response = await api.get(`/categories/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Crear una categoría
  async createCategory(data) {
    try {
      const response = await api.post('/categories', data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Actualizar una categoría
  async updateCategory(id, data) {
    try {
      const response = await api.put(`/categories/${id}`, data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Eliminar una categoría
  async deleteCategory(id) {
    try {
      const response = await api.delete(`/categories/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  },
};