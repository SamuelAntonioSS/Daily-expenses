import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// Formatear moneda
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-SV', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

// Formatear fecha
export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
  try {
    return format(new Date(date), formatStr, { locale: es });
  } catch (error) {
    return '';
  }
};

// Formatear fecha relativa
export const formatRelativeDate = (date) => {
  const now = new Date();
  const targetDate = new Date(date);
  const diffTime = Math.abs(now - targetDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Hoy';
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `Hace ${diffDays} días`;
  return formatDate(date);
};

// Capitalizar primera letra
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Obtener iniciales del nombre
export const getInitials = (name) => {
  if (!name) return '';
  const names = name.split(' ');
  if (names.length === 1) return names[0].charAt(0).toUpperCase();
  return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
};