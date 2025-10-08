import Expense from "../model/Expense.js";
import Income from "../model/Income.js";
import Budget from "../model/Budget.js";

const dashboardController = {};

/**
 * GET /api/dashboard/summary
 * Obtiene resumen general: total ingresos, gastos y balance
 */
dashboardController.getSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { user: req.user.id };

    // Aplicar filtro de fechas si se proporciona
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Calcular total de gastos
    const totalExpenses = await Expense.aggregate([
      { $match: query },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // Calcular total de ingresos
    const totalIncomes = await Income.aggregate([
      { $match: query },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const expenses = totalExpenses[0]?.total || 0;
    const incomes = totalIncomes[0]?.total || 0;
    const balance = incomes - expenses;

    res.json({
      totalExpenses: expenses,
      totalIncomes: incomes,
      balance,
      period: {
        startDate: startDate || null,
        endDate: endDate || null
      }
    });
  } catch (error) {
    console.error("Error en getSummary:", error);
    res.status(500).json({ message: "Error al obtener resumen" });
  }
};

/**
 * GET /api/dashboard/by-category
 * Obtiene gastos e ingresos agrupados por categoría
 */
dashboardController.getByCategory = async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;
    const query = { user: req.user.id };

    // Aplicar filtro de fechas
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    let expensesByCategory = [];
    let incomesByCategory = [];

    // Obtener gastos por categoría si type no es "income"
    if (!type || type === "expense") {
      expensesByCategory = await Expense.aggregate([
        { $match: query },
        {
          $group: {
            _id: "$category",
            total: { $sum: "$amount" },
            count: { $sum: 1 }
          }
        },
        {
          $lookup: {
            from: "categories",
            localField: "_id",
            foreignField: "_id",
            as: "category"
          }
        },
        { $unwind: "$category" },
        {
          $project: {
            _id: 0,
            categoryId: "$_id",
            categoryName: "$category.name",
            type: "$category.type",
            icon: "$category.icon",
            color: "$category.color",
            total: 1,
            count: 1
          }
        },
        { $sort: { total: -1 } }
      ]);
    }

    // Obtener ingresos por categoría si type no es "expense"
    if (!type || type === "income") {
      incomesByCategory = await Income.aggregate([
        { $match: query },
        {
          $group: {
            _id: "$category",
            total: { $sum: "$amount" },
            count: { $sum: 1 }
          }
        },
        {
          $lookup: {
            from: "categories",
            localField: "_id",
            foreignField: "_id",
            as: "category"
          }
        },
        { $unwind: "$category" },
        {
          $project: {
            _id: 0,
            categoryId: "$_id",
            categoryName: "$category.name",
            type: "$category.type",
            icon: "$category.icon",
            color: "$category.color",
            total: 1,
            count: 1
          }
        },
        { $sort: { total: -1 } }
      ]);
    }

    res.json({
      expenses: expensesByCategory,
      incomes: incomesByCategory
    });
  } catch (error) {
    console.error("Error en getByCategory:", error);
    res.status(500).json({ message: "Error al obtener datos por categoría" });
  }
};

/**
 * GET /api/dashboard/monthly-trend
 * Obtiene tendencia mensual de ingresos y gastos
 */
dashboardController.getMonthlyTrend = async (req, res) => {
  try {
    const { year } = req.query;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    const query = {
      user: req.user.id,
      date: {
        $gte: new Date(`${currentYear}-01-01`),
        $lte: new Date(`${currentYear}-12-31`)
      }
    };

     // Gastos mensuales
    const monthlyExpenses = await Expense.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $month: "$date" },
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Ingresos mensuales
    const monthlyIncomes = await Income.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $month: "$date" },
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Crear array de 12 meses
    const months = [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    const trend = months.map((month, index) => {
      const monthNumber = index + 1;
      const expense = monthlyExpenses.find(e => e._id === monthNumber) || { total: 0, count: 0 };
      const income = monthlyIncomes.find(i => i._id === monthNumber) || { total: 0, count: 0 };

      return {
        month,
        monthNumber,
        expenses: expense.total,
        incomes: income.total,
        balance: income.total - expense.total,
        expenseCount: expense.count,
        incomeCount: income.count
      };
    });

    res.json({
      year: currentYear,
      trend
    });
  } catch (error) {
    console.error("Error en getMonthlyTrend:", error);
    res.status(500).json({ message: "Error al obtener tendencia mensual" });
  }
};

/**
 * GET /api/dashboard/recent-transactions
 * Obtiene las transacciones más recientes (gastos e ingresos combinados)
 */
dashboardController.getRecentTransactions = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const limitNum = parseInt(limit);

    // Obtener gastos recientes
    const recentExpenses = await Expense.find({ user: req.user.id })
      .populate("category", "name type icon color")
      .select("-__v")
      .sort({ date: -1 })
      .limit(limitNum)
      .lean();

    // Obtener ingresos recientes
    const recentIncomes = await Income.find({ user: req.user.id })
      .populate("category", "name type icon color")
      .select("-__v")
      .sort({ date: -1 })
      .limit(limitNum)
      .lean();

    // Agregar tipo de transacción
    const expenses = recentExpenses.map(e => ({ ...e, transactionType: "expense" }));
    const incomes = recentIncomes.map(i => ({ ...i, transactionType: "income" }));

    // Combinar y ordenar por fecha
    const transactions = [...expenses, ...incomes]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limitNum);

    res.json(transactions);
  } catch (error) {
    console.error("Error en getRecentTransactions:", error);
    res.status(500).json({ message: "Error al obtener transacciones recientes" });
  }
};

export default dashboardController;