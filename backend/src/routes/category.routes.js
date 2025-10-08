import { Router } from "express";
import categoryController from "../controller/categoryController.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/categories - Obtener todas las categorías
router.get("/", categoryController.getCategories);

// GET /api/categories/:id - Obtener categoría por ID
router.get("/:id", categoryController.getCategoryById);

// POST /api/categories - Crear nueva categoría
router.post("/", categoryController.createCategory);

// PUT /api/categories/:id - Actualizar categoría
router.put("/:id", categoryController.updateCategory);

// DELETE /api/categories/:id - Eliminar categoría
router.delete("/:id", categoryController.deleteCategory);

export default router;