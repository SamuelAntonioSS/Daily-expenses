import api from './api';

export const dashboardService = {
  // Obtener resumen general
  async getSummary(filters = {}) {
    try {
      const params = new URLSearchParams(filters).toString();
      const endpoint = params ? `/dashboard/summary?${params}` : '/dashboard/summary';
      const response = await api.get(endpoint);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Obtener datos por categoría
  async getByCategory(filters = {}) {
    try {
      const params = new URLSearchParams(filters).toString();
      const endpoint = params ? `/dashboard/by-category?${params}` : '/dashboard/by-category';
      const response = await api.get(endpoint);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Obtener tendencia mensual
  async getMonthlyTrend(year) {
    try {
      const endpoint = year ? `/dashboard/monthly-trend?year=${year}` : '/dashboard/monthly-trend';
      const response = await api.get(endpoint);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Obtener transacciones recientes
  async getRecentTransactions(limit = 10) {
    try {
      const response = await api.get(`/dashboard/recent-transactions?limit=${limit}`);
      return response;
    } catch (error) {
      throw error;
    }
  },
};