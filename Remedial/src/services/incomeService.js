import api from './api';

export const incomeService = {
  // Obtener todos los ingresos
  async getIncomes(filters = {}) {
    try {
      const params = new URLSearchParams(filters).toString();
      const endpoint = params ? `/incomes?${params}` : '/incomes';
      const response = await api.get(endpoint);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Obtener un ingreso por ID
  async getIncomeById(id) {
    try {
      const response = await api.get(`/incomes/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Crear un ingreso
  async createIncome(data) {
    try {
      const response = await api.post('/incomes', data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Actualizar un ingreso
  async updateIncome(id, data) {
    try {
      const response = await api.put(`/incomes/${id}`, data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Eliminar un ingreso
  async deleteIncome(id) {
    try {
      const response = await api.delete(`/incomes/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  },
};