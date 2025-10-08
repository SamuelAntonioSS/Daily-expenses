import api from './api';

export const expenseService = {
  // Obtener todos los gastos
  async getExpenses(filters = {}) {
    try {
      const params = new URLSearchParams(filters).toString();
      const endpoint = params ? `/expenses?${params}` : '/expenses';
      const response = await api.get(endpoint);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Obtener un gasto por ID
  async getExpenseById(id) {
    try {
      const response = await api.get(`/expenses/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Crear un gasto
  async createExpense(data) {
    try {
      const response = await api.post('/expenses', data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Actualizar un gasto
  async updateExpense(id, data) {
    try {
      const response = await api.put(`/expenses/${id}`, data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Eliminar un gasto
  async deleteExpense(id) {
    try {
      const response = await api.delete(`/expenses/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  },
};