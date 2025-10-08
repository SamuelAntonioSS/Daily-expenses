import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { incomeService } from '../../services/incomeService';
import { categoryService } from '../../services/categoryService';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import LoadingScreen from '../../components/LoadingScreen';
import { INCOME_SOURCES } from '../../constants/config';

const EditIncomeScreen = ({ navigation, route }) => {
  const { id } = route.params;
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    category: '',
    date: '',
    source: 'salary',
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [incomeData, categoriesData] = await Promise.all([
        incomeService.getIncomeById(id),
        categoryService.getCategories('income'),
      ]);

      setFormData({
        amount: incomeData.amount.toString(),
        description: incomeData.description,
        category: incomeData.category._id || incomeData.category,
        date: incomeData.date.split('T')[0],
        source: incomeData.source || 'salary',
      });
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'No se pudo cargar el ingreso');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'El monto debe ser mayor a 0';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'La descripción es obligatoria';
    }

    if (!formData.category) {
      newErrors.category = 'Selecciona una categoría';
    }

    if (!formData.date) {
      newErrors.date = 'La fecha es obligatoria';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setSubmitting(true);
    try {
      const dataToSend = {
        ...formData,
        amount: parseFloat(formData.amount),
      };

      await incomeService.updateIncome(id, dataToSend);
      Alert.alert('Éxito', 'Ingreso actualizado correctamente', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', error.message || 'No se pudo actualizar el ingreso');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Eliminar ingreso',
      '¿Estás seguro de que deseas eliminar este ingreso?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await incomeService.deleteIncome(id);
              Alert.alert('Éxito', 'Ingreso eliminado correctamente', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el ingreso');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="close" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Editar Ingreso</Text>
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={24} color={COLORS.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <CustomInput
          label="Monto"
          value={formData.amount}
          onChangeText={(value) => handleChange('amount', value)}
          placeholder="0.00"
          keyboardType="decimal-pad"
          icon="cash-outline"
          error={errors.amount}
        />

        <CustomInput
          label="Descripción"
          value={formData.description}
          onChangeText={(value) => handleChange('description', value)}
          placeholder="¿De dónde proviene?"
          icon="document-text-outline"
          error={errors.description}
        />

        {/* Categorías */}
        <View style={styles.section}>
          <Text style={styles.label}>Categoría</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat._id}
                style={[
                  styles.categoryChip,
                  formData.category === cat._id && styles.categoryChipSelected,
                ]}
                onPress={() => handleChange('category', cat._id)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    formData.category === cat._id && styles.categoryTextSelected,
                  ]}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          {errors.category && (
            <Text style={styles.errorText}>{errors.category}</Text>
          )}
        </View>

        {/* Fuentes de ingreso */}
        <View style={styles.section}>
          <Text style={styles.label}>Fuente de ingreso</Text>
          <View style={styles.sourcesContainer}>
            {INCOME_SOURCES.map((sourceItem) => (
              <TouchableOpacity
                key={sourceItem.value}
                style={[
                  styles.sourceChip,
                  formData.source === sourceItem.value && styles.sourceChipSelected,
                ]}
                onPress={() => handleChange('source', sourceItem.value)}
              >
                <Text
                  style={[
                    styles.sourceText,
                    formData.source === sourceItem.value && styles.sourceTextSelected,
                  ]}
                >
                  {sourceItem.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <CustomInput
          label="Fecha"
          value={formData.date}
          onChangeText={(value) => handleChange('date', value)}
          placeholder="YYYY-MM-DD"
          icon="calendar-outline"
          error={errors.date}
        />

        <CustomButton
          title="Actualizar Ingreso"
          onPress={handleSubmit}
          loading={submitting}
          variant="success"
          style={styles.submitButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  deleteButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  categoriesContainer: {
    paddingVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  categoryTextSelected: {
    color: COLORS.white,
  },
  sourcesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sourceChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sourceChipSelected: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  sourceText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  sourceTextSelected: {
    color: COLORS.white,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.danger,
    marginTop: 4,
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 32,
  },
});

export default EditIncomeScreen;