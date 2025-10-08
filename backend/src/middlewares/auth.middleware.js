import jwt from "jsonwebtoken";
import config from "../../config.js";

/**
 * Middleware para verificar token JWT
 */
export const authenticateToken = (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ message: "Token no proporcionado" });
    }

    // Verificar token usando la configuración
    jwt.verify(token, config.jwtSecret, (err, user) => {
      if (err) {
        return res.status(403).json({ message: "Token inválido o expirado" });
      }

      req.user = user;
      next();
    });
  } catch (error) {
    console.error("Error en authenticateToken:", error);
    res.status(500).json({ message: "Error al autenticar" });
  }
};