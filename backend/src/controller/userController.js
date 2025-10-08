import User from "../model/User.js";

const userController = {};

/**
 * GET /api/users/profile
 * Obtiene el perfil del usuario autenticado
 */
userController.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -__v");
    
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json(user);
  } catch (error) {
    console.error("Error en getProfile:", error);
    res.status(500).json({ message: "Error al obtener perfil" });
  }
};

/**
 * PUT /api/users/profile
 * Actualiza el perfil del usuario autenticado
 */
userController.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    // Verificar si el email ya existe (si se está cambiando)
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: req.user.id } });
      if (existingUser) {
        return res.status(400).json({ message: "El email ya está en uso" });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    ).select("-password -__v");

    res.json({
      message: "Perfil actualizado exitosamente",
      user
    });
  } catch (error) {
    console.error("Error en updateProfile:", error);
    res.status(500).json({ message: "Error al actualizar perfil" });
  }
};

/**
 * PUT /api/users/password
 * Cambia la contraseña del usuario
 */
userController.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id);

    // Verificar contraseña actual
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: "Contraseña actual incorrecta" });
    }

    // Actualizar contraseña
    user.password = newPassword;
    await user.save();

    res.json({ message: "Contraseña actualizada exitosamente" });
  } catch (error) {
    console.error("Error en changePassword:", error);
    res.status(500).json({ message: "Error al cambiar contraseña" });
  }
};

export default userController;