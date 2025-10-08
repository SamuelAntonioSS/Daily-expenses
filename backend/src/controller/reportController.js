import Expense from "../model/Expense.js";
import Income from "../model/Income.js";

const reportController = {};

/**
 * GET /api/reports/detailed
 * Genera un reporte detallado con filtros avanzados
 */
reportController.getDetailedReport = async (req, res) => {
  try {
    const { startDate, endDate, category, type } = req.query;
    const query = { user: req.user.id };

    // Filtros de fecha
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Filtro de categoría
    if (category) {
      query.category = category;
    }

    let expenses = [];
    let incomes = [];
    let totalExpenses = 0;
    let totalIncomes = 0;

    // Obtener gastos si type no es "income"
    if (!type || type === "expense") {
      expenses = await Expense.find(query)
        .populate("category", "name type icon color")
        .select("-__v")
        .sort({ date: -1 })
        .lean();
      
      totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    }

    // Obtener ingresos si type no es "expense"
    if (!type || type === "income") {
      incomes = await Income.find(query)
        .populate("category", "name type icon color")
        .select("-__v")
        .sort({ date: -1 })
        .lean();
      
      totalIncomes = incomes.reduce((sum, inc) => sum + inc.amount, 0);
    }

    const balance = totalIncomes - totalExpenses;

    res.json({
      period: {
        startDate: startDate || null,
        endDate: endDate || null
      },
      summary: {
        totalExpenses,
        totalIncomes,
        balance,
        expenseCount: expenses.length,
        incomeCount: incomes.length
      },
      expenses,
      incomes
    });
  } catch (error) {
    console.error("Error en getDetailedReport:", error);
    res.status(500).json({ message: "Error al generar reporte detallado" });
  }
};

/**
 * GET /api/reports/by-period
 * Genera reporte agrupado por período (día, semana, mes)
 */
reportController.getByPeriod = async (req, res) => {
  try {
    const { startDate, endDate, groupBy = "day" } = req.query;
    const query = { user: req.user.id };

    // Filtros de fecha
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    let groupFormat;
    switch (groupBy) {
      case "week":
        groupFormat = { $week: "$date" };
        break;
      case "month":
        groupFormat = { $month: "$date" };
        break;
      case "year":
        groupFormat = { $year: "$date" };
        break;
      default: // day
        groupFormat = { $dateToString: { format: "%Y-%m-%d", date: "$date" } };
    }

    // Gastos por período
    const expensesByPeriod = await Expense.aggregate([
      { $match: query },
      {
        $group: {
          _id: groupFormat,
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Ingresos por período
    const incomesByPeriod = await Income.aggregate([
      { $match: query },
      {
        $group: {
          _id: groupFormat,
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      groupBy,
      expenses: expensesByPeriod,
      incomes: incomesByPeriod
    });
  } catch (error) {
    console.error("Error en getByPeriod:", error);
    res.status(500).json({ message: "Error al generar reporte por período" });
  }
};

/**
 * GET /api/reports/comparison
 * Compara dos períodos de tiempo
 */
reportController.getComparison = async (req, res) => {
  try {
    const { 
      startDate1, endDate1, 
      startDate2, endDate2 
    } = req.query;

    if (!startDate1 || !endDate1 || !startDate2 || !endDate2) {
      return res.status(400).json({ 
        message: "Se requieren las fechas de ambos períodos" 
      });
    }

    const query1 = {
      user: req.user.id,
      date: {
        $gte: new Date(startDate1),
        $lte: new Date(endDate1)
      }
    };

    const query2 = {
      user: req.user.id,
      date: {
        $gte: new Date(startDate2),
        $lte: new Date(endDate2)
      }
    };

    // Período 1
    const expenses1 = await Expense.aggregate([
      { $match: query1 },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const incomes1 = await Income.aggregate([
      { $match: query1 },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // Período 2
    const expenses2 = await Expense.aggregate([
      { $match: query2 },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const incomes2 = await Income.aggregate([
      { $match: query2 },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const period1 = {
      expenses: expenses1[0]?.total || 0,
      incomes: incomes1[0]?.total || 0
    };
    period1.balance = period1.incomes - period1.expenses;

    const period2 = {
      expenses: expenses2[0]?.total || 0,
      incomes: incomes2[0]?.total || 0
    };
    period2.balance = period2.incomes - period2.expenses;

    const comparison = {
      expensesDiff: period2.expenses - period1.expenses,
      incomesDiff: period2.incomes - period1.incomes,
      balanceDiff: period2.balance - period1.balance,
      expensesChange: period1.expenses ? ((period2.expenses - period1.expenses) / period1.expenses * 100) : 0,
      incomesChange: period1.incomes ? ((period2.incomes - period1.incomes) / period1.incomes * 100) : 0
    };

    res.json({
      period1: {
        startDate: startDate1,
        endDate: endDate1,
        ...period1
      },
      period2: {
        startDate: startDate2,
        endDate: endDate2,
        ...period2
      },
      comparison
    });
  } catch (error) {
    console.error("Error en getComparison:", error);
    res.status(500).json({ message: "Error al comparar períodos" });
  }
};

export default reportController;