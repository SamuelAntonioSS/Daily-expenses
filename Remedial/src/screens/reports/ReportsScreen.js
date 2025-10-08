import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
import { COLORS } from '../../constants/colors';
import { dashboardService } from '../../services/dashboardService';
import LoadingScreen from '../../components/LoadingScreen';
import { formatCurrency } from '../../utils/formatters';

const screenWidth = Dimensions.get('window').width;

const ReportsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('month'); // month, year
  const [summary, setSummary] = useState({
    totalExpenses: 0,
    totalIncomes: 0,
    balance: 0,
  });
  const [categoryData, setCategoryData] = useState({
    expenses: [],
    incomes: [],
  });
  const [monthlyTrend, setMonthlyTrend] = useState([]);

  const fetchData = async () => {
    try {
      const currentYear = new Date().getFullYear();
      const [summaryData, categoryStats, trendData] = await Promise.all([
        dashboardService.getSummary(),
        dashboardService.getByCategory(),
        dashboardService.getMonthlyTrend(currentYear),
      ]);

      setSummary(summaryData);
      setCategoryData(categoryStats);
      setMonthlyTrend(trendData.trend);
    } catch (error) {
      console.error('Error fetching reports:', error);
      Alert.alert('Error', 'No se pudieron cargar los reportes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // Preparar datos para gráfica de línea (tendencia mensual)
  const prepareLineChartData = () => {
    const labels = monthlyTrend.slice(0, 6).map((item) => item.month.substring(0, 3));
    const expensesData = monthlyTrend.slice(0, 6).map((item) => item.expenses);
    const incomesData = monthlyTrend.slice(0, 6).map((item) => item.incomes);

    return {
      labels,
      datasets: [
        {
          data: expensesData,
          color: (opacity = 1) => COLORS.expense,
          strokeWidth: 2,
        },
        {
          data: incomesData,
          color: (opacity = 1) => COLORS.success,
          strokeWidth: 2,
        },
      ],
      legend: ['Gastos', 'Ingresos'],
    };
  };

  // Preparar datos para gráfica de pastel (categorías de gastos)
  const preparePieChartData = () => {
    const colors = [
      '#FF6384',
      '#36A2EB',
      '#FFCE56',
      '#4BC0C0',
      '#9966FF',
      '#FF9F40',
    ];

    return categoryData.expenses.slice(0, 6).map((item, index) => ({
      name: item.categoryName,
      population: item.total,
      color: colors[index % colors.length],
      legendFontColor: COLORS.text,
      legendFontSize: 12,
    }));
  };

  // Preparar datos para gráfica de barras (comparación por categoría)
  const prepareBarChartData = () => {
    const topCategories = categoryData.expenses.slice(0, 5);
    const labels = topCategories.map((item) => item.categoryName.substring(0, 8));
    const data = topCategories.map((item) => item.total);

    return {
      labels,
      datasets: [
        {
          data,
        },
      ],
    };
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const lineChartData = prepareLineChartData();
  const pieChartData = preparePieChartData();
  const barChartData = prepareBarChartData();

  const chartConfig = {
    backgroundColor: COLORS.white,
    backgroundGradientFrom: COLORS.white,
    backgroundGradientTo: COLORS.white,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
    labelColor: (opacity = 1) => COLORS.text,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: COLORS.primary,
    },
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Reportes</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, { borderLeftColor: COLORS.success }]}>
            <Text style={styles.summaryLabel}>Total Ingresos</Text>
            <Text style={[styles.summaryAmount, { color: COLORS.success }]}>
              {formatCurrency(summary.totalIncomes)}
            </Text>
          </View>

          <View style={[styles.summaryCard, { borderLeftColor: COLORS.expense }]}>
            <Text style={styles.summaryLabel}>Total Gastos</Text>
            <Text style={[styles.summaryAmount, { color: COLORS.expense }]}>
              {formatCurrency(summary.totalExpenses)}
            </Text>
          </View>

          <View style={[styles.summaryCard, { borderLeftColor: COLORS.primary }]}>
            <Text style={styles.summaryLabel}>Balance</Text>
            <Text
              style={[
                styles.summaryAmount,
                { color: summary.balance >= 0 ? COLORS.success : COLORS.expense },
              ]}
            >
              {formatCurrency(summary.balance)}
            </Text>
          </View>
        </View>

        {/* Tendencia Mensual */}
        {monthlyTrend.length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Tendencia Mensual</Text>
              <Ionicons name="trending-up" size={24} color={COLORS.primary} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <LineChart
                data={lineChartData}
                width={screenWidth * 1.2}
                height={220}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
                withInnerLines={false}
                withOuterLines={true}
                withVerticalLabels={true}
                withHorizontalLabels={true}
              />
            </ScrollView>
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.expense }]} />
                <Text style={styles.legendText}>Gastos</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.success }]} />
                <Text style={styles.legendText}>Ingresos</Text>
              </View>
            </View>
          </View>
        )}

        {/* Gastos por Categoría (Pie Chart) */}
        {pieChartData.length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Gastos por Categoría</Text>
              <Ionicons name="pie-chart" size={24} color={COLORS.primary} />
            </View>
            <PieChart
              data={pieChartData}
              width={screenWidth - 48}
              height={220}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </View>
        )}

        {/* Top 5 Categorías (Bar Chart) */}
        {categoryData.expenses.length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Top 5 Categorías</Text>
              <Ionicons name="bar-chart" size={24} color={COLORS.primary} />
            </View>
            <BarChart
              data={barChartData}
              width={screenWidth - 48}
              height={220}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => COLORS.expense,
              }}
              style={styles.chart}
              showValuesOnTopOfBars={true}
              fromZero={true}
            />
          </View>
        )}

        {/* Lista de categorías con montos */}
        <View style={styles.categoryListContainer}>
          <Text style={styles.sectionTitle}>Detalle por Categoría</Text>
          {categoryData.expenses.map((item, index) => (
            <View key={index} style={styles.categoryItem}>
              <View style={styles.categoryItemLeft}>
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: COLORS.expense },
                  ]}
                />
                <View>
                  <Text style={styles.categoryItemName}>{item.categoryName}</Text>
                  <Text style={styles.categoryItemCount}>
                    {item.count} {item.count === 1 ? 'transacción' : 'transacciones'}
                  </Text>
                </View>
              </View>
              <Text style={styles.categoryItemAmount}>
                {formatCurrency(item.total)}
              </Text>
            </View>
          ))}
        </View>

        {/* Espacio al final */}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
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
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  summaryContainer: {
    padding: 24,
    gap: 12,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: '700',
  },
  chartContainer: {
    backgroundColor: COLORS.white,
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 14,
    color: COLORS.text,
  },
  categoryListContainer: {
    backgroundColor: COLORS.white,
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  categoryItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  categoryItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryItemCount: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  categoryItemAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
});

export default ReportsScreen;