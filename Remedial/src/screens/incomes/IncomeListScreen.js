import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { incomeService } from '../../services/incomeService';
import TransactionCard from '../../components/TransactionCard';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import { formatCurrency } from '../../utils/formatters';

const IncomeListScreen = ({ navigation }) => {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalIncomes, setTotalIncomes] = useState(0);

  const fetchIncomes = async () => {
    try {
      const data = await incomeService.getIncomes();
      setIncomes(data);
      
      // Calcular total
      const total = data.reduce((sum, income) => sum + income.amount, 0);
      setTotalIncomes(total);
    } catch (error) {
      console.error('Error fetching incomes:', error);
      Alert.alert('Error', 'No se pudieron cargar los ingresos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchIncomes();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchIncomes();
  };

  const handleDelete = (income) => {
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
              await incomeService.deleteIncome(income._id);
              Alert.alert('Éxito', 'Ingreso eliminado correctamente');
              fetchIncomes();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el ingreso');
            }
          },
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total de Ingresos</Text>
        <Text style={styles.totalAmount}>{formatCurrency(totalIncomes)}</Text>
      </View>
    </View>
  );

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header fijo */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Mis Ingresos</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddIncome')}
        >
          <Ionicons name="add" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={incomes}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TransactionCard
            transaction={{ ...item, transactionType: 'income' }}
            onPress={() => navigation.navigate('EditIncome', { id: item._id })}
            onDelete={handleDelete}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <EmptyState
            icon="trending-up-outline"
            title="No hay ingresos registrados"
            message="Comienza agregando tu primer ingreso"
          />
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topHeader: {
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
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 24,
    paddingTop: 16,
  },
  header: {
    marginBottom: 24,
  },
  totalCard: {
    backgroundColor: COLORS.success + '15',
    padding: 20,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
  },
  totalLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.success,
  },
});

export default IncomeListScreen;