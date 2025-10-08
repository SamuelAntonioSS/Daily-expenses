import { Router } from "express";
import expenseController from "../controller/expenseController.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/expenses - Obtener todos los gastos
router.get("/", expenseController.getExpenses);

// GET /api/expenses/:id - Obtener gasto por ID
router.get("/:id", expenseController.getExpenseById);

// POST /api/expenses - Crear nuevo gasto
router.post("/", expenseController.createExpense);

// PUT /api/expenses/:id - Actualizar gasto
router.put("/:id", expenseController.updateExpense);

// DELETE /api/expenses/:id - Eliminar gasto
router.delete("/:id", expenseController.deleteExpense);

export default router;