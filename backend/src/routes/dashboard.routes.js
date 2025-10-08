import { Router } from "express";
import dashboardController from "../controller/dashboardController.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/dashboard/summary - Obtener resumen general
router.get("/summary", dashboardController.getSummary);

// GET /api/dashboard/by-category - Obtener datos por categoría
router.get("/by-category", dashboardController.getByCategory);

// GET /api/dashboard/monthly-trend - Obtener tendencia mensual
router.get("/monthly-trend", dashboardController.getMonthlyTrend);

// GET /api/dashboard/recent-transactions - Obtener transacciones recientes
router.get("/recent-transactions", dashboardController.getRecentTransactions);

export default router;