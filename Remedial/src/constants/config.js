// Cambia esta URL por tu IP local cuando uses Expo Go
// Para encontrar tu IP: ipconfig (Windows) o ifconfig (Mac/Linux)
//export const API_URL = 'http://192.168.1.X:4000/api'; // CAMBIA LA X por tu IP

// O si usas el emulador de Android Studio:
export const API_URL = 'https://daily-expenses-ncpz.onrender.com/api';

export const STORAGE_KEYS = {
  TOKEN: '@expense_tracker_token',
  USER: '@expense_tracker_user',
};

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'card', label: 'Tarjeta' },
  { value: 'transfer', label: 'Transferencia' },
  { value: 'other', label: 'Otro' },
];

export const INCOME_SOURCES = [
  { value: 'salary', label: 'Salario' },
  { value: 'bonus', label: 'Bonificación' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'investment', label: 'Inversión' },
  { value: 'other', label: 'Otro' },
];