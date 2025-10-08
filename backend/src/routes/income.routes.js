import { Router } from "express";
import incomeController from "../controller/incomeController.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/incomes - Obtener todos los ingresos
router.get("/", incomeController.getIncomes);

// GET /api/incomes/:id - Obtener ingreso por ID
router.get("/:id", incomeController.getIncomeById);

// POST /api/incomes - Crear nuevo ingreso
router.post("/", incomeController.createIncome);

// PUT /api/incomes/:id - Actualizar ingreso
router.put("/:id", incomeController.updateIncome);

// DELETE /api/incomes/:id - Eliminar ingreso
router.delete("/:id", incomeController.deleteIncome);

export default router;