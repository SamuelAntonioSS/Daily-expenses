import { Router } from "express";
import userController from "../controller/userController.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/users/profile - Obtener perfil
router.get("/profile", userController.getProfile);

// PUT /api/users/profile - Actualizar perfil
router.put("/profile", userController.updateProfile);

// PUT /api/users/password - Cambiar contraseña
router.put("/password", userController.changePassword);

export default router;