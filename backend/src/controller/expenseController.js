import Expense from "../model/Expense.js";

const expenseController = {};

/**
 * GET /api/expenses
 * Obtiene todos los gastos del usuario autenticado con filtros opcionales
 */
expenseController.getExpenses = async (req, res) => {
  try {
    const query = { user: req.user.id };

    const { category, startDate, endDate, minAmount, maxAmount, search } = req.query;

    // Filtrar por categoría
    if (category) {
      query.category = category;
    }

    // Filtrar por rango de fechas
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Filtrar por rango de montos
    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = Number(minAmount);
      if (maxAmount) query.amount.$lte = Number(maxAmount);
    }

    // Buscar en descripción
    if (search) {
      query.description = { $regex: search, $options: "i" };
    }

    const expenses = await Expense.find(query)
      .populate("category", "name type icon color")
      .select("-__v")
      .sort({ date: -1 })
      .lean();

    res.json(expenses);
  } catch (error) {
    console.error("Error en getExpenses:", error);
    res.status(500).json({ message: "Error al obtener gastos" });
  }
};

/**
 * GET /api/expenses/:id
 * Obtiene un gasto específico por ID
 */
expenseController.getExpenseById = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate("category", "name type icon color").select("-__v");

    if (!expense) {
      return res.status(404).json({ message: "Gasto no encontrado" });
    }

    res.json(expense);
  } catch (error) {
    console.error("Error en getExpenseById:", error);
    res.status(500).json({ message: "Error al obtener gasto" });
  }
};

/**
 * POST /api/expenses
 * Crea un nuevo gasto
 */
expenseController.createExpense = async (req, res) => {
  try {
    const { amount, description, category, date, paymentMethod } = req.body;

    const expense = new Expense({
      user: req.user.id,
      amount,
      description,
      category,
      date,
      paymentMethod
    });

    await expense.save();
    await expense.populate("category", "name type icon color");

    res.status(201).json({
      message: "Gasto creado exitosamente",
      expense
    });
  } catch (error) {
    console.error("Error en createExpense:", error);
    res.status(500).json({ message: "Error al crear gasto" });
  }
};

/**
 * PUT /api/expenses/:id
 * Actualiza un gasto existente
 */
expenseController.updateExpense = async (req, res) => {
  try {
    const { amount, description, category, date, paymentMethod } = req.body;

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { amount, description, category, date, paymentMethod },
      { new: true, runValidators: true }
    ).populate("category", "name type icon color").select("-__v");

    if (!expense) {
      return res.status(404).json({ message: "Gasto no encontrado" });
    }

    res.json({
      message: "Gasto actualizado exitosamente",
      expense
    });
  } catch (error) {
    console.error("Error en updateExpense:", error);
    res.status(500).json({ message: "Error al actualizar gasto" });
  }
};

/**
 * DELETE /api/expenses/:id
 * Elimina un gasto
 */
expenseController.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!expense) {
      return res.status(404).json({ message: "Gasto no encontrado" });
    }

    res.json({ message: "Gasto eliminado exitosamente" });
  } catch (error) {
    console.error("Error en deleteExpense:", error);
    res.status(500).json({ message: "Error al eliminar gasto" });
  }
};

export default expenseController;