import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

const CategoryIcon = ({ icon = 'pricetag', color = COLORS.primary, size = 24, style }) => {
  // Mapeo de iconos personalizados
  const iconMap = {
    food: 'restaurant',
    transport: 'car',
    shopping: 'cart',
    entertainment: 'game-controller',
    health: 'fitness',
    education: 'school',
    bills: 'receipt',
    salary: 'wallet',
    gift: 'gift',
    other: 'ellipsis-horizontal',
    default: 'pricetag',
  };

  const iconName = iconMap[icon] || iconMap.default;

  return (
    <View style={[styles.container, { backgroundColor: color + '20' }, style]}>
      <Ionicons name={iconName} size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default CategoryIcon;