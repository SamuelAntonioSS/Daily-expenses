import Income from "../model/Income.js";

const incomeController = {};

/**
 * GET /api/incomes
 * Obtiene todos los ingresos del usuario autenticado con filtros opcionales
 */
incomeController.getIncomes = async (req, res) => {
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

    const incomes = await Income.find(query)
      .populate("category", "name type icon color")
      .select("-__v")
      .sort({ date: -1 })
      .lean();

    res.json(incomes);
  } catch (error) {
    console.error("Error en getIncomes:", error);
    res.status(500).json({ message: "Error al obtener ingresos" });
  }
};

/**
 * GET /api/incomes/:id
 * Obtiene un ingreso específico por ID
 */
incomeController.getIncomeById = async (req, res) => {
  try {
    const income = await Income.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate("category", "name type icon color").select("-__v");

    if (!income) {
      return res.status(404).json({ message: "Ingreso no encontrado" });
    }

    res.json(income);
  } catch (error) {
    console.error("Error en getIncomeById:", error);
    res.status(500).json({ message: "Error al obtener ingreso" });
  }
};

/**
 * POST /api/incomes
 * Crea un nuevo ingreso
 */
incomeController.createIncome = async (req, res) => {
  try {
    const { amount, description, category, date, source } = req.body;

    const income = new Income({
      user: req.user.id,
      amount,
      description,
      category,
      date,
      source
    });

    await income.save();
    await income.populate("category", "name type icon color");

    res.status(201).json({
      message: "Ingreso creado exitosamente",
      income
    });
  } catch (error) {
    console.error("Error en createIncome:", error);
    res.status(500).json({ message: "Error al crear ingreso" });
  }
};

/**
 * PUT /api/incomes/:id
 * Actualiza un ingreso existente
 */
incomeController.updateIncome = async (req, res) => {
  try {
    const { amount, description, category, date, source } = req.body;

    const income = await Income.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { amount, description, category, date, source },
      { new: true, runValidators: true }
    ).populate("category", "name type icon color").select("-__v");

    if (!income) {
      return res.status(404).json({ message: "Ingreso no encontrado" });
    }

    res.json({
      message: "Ingreso actualizado exitosamente",
      income
    });
  } catch (error) {
    console.error("Error en updateIncome:", error);
    res.status(500).json({ message: "Error al actualizar ingreso" });
  }
};

/**
 * DELETE /api/incomes/:id
 * Elimina un ingreso
 */
incomeController.deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!income) {
      return res.status(404).json({ message: "Ingreso no encontrado" });
    }

    res.json({ message: "Ingreso eliminado exitosamente" });
  } catch (error) {
    console.error("Error en deleteIncome:", error);
    res.status(500).json({ message: "Error al eliminar ingreso" });
  }
};

export default incomeController;