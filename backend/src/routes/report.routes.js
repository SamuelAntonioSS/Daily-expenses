import { Router } from "express";
import reportController from "../controller/reportController.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/reports/detailed - Obtener reporte detallado
router.get("/detailed", reportController.getDetailedReport);

// GET /api/reports/by-period - Obtener reporte por período
router.get("/by-period", reportController.getByPeriod);

// GET /api/reports/comparison - Comparar dos períodos
router.get("/comparison", reportController.getComparison);

export default router;