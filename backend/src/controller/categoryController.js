import Category from "../model/Category.js";

const categoryController = {};

/**
 * GET /api/categories
 * Obtiene todas las categorías, con filtro opcional por tipo
 */
categoryController.getCategories = async (req, res) => {
  try {
    const query = {};
    
    const { type } = req.query;

    // Filtrar por tipo si se proporciona (expense o income)
    if (type) {
      query.type = type;
    }

    const categories = await Category.find(query)
      .select("-__v")
      .lean();

    res.json(categories);
  } catch (error) {
    console.error("Error en getCategories:", error);
    res.status(500).json({ message: "Error al obtener categorías" });
  }
};

/**
 * GET /api/categories/:id
 * Obtiene una categoría por ID
 */
categoryController.getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).select("-__v");

    if (!category) {
      return res.status(404).json({ message: "Categoría no encontrada" });
    }

    res.json(category);
  } catch (error) {
    console.error("Error en getCategoryById:", error);
    res.status(500).json({ message: "Error al obtener categoría" });
  }
};

/**
 * POST /api/categories
 * Crea una nueva categoría
 */
categoryController.createCategory = async (req, res) => {
  try {
    const { name, type, icon, color } = req.body;

    const category = new Category({
      name,
      type,
      icon,
      color
    });

    await category.save();

    res.status(201).json({
      message: "Categoría creada exitosamente",
      category
    });
  } catch (error) {
    console.error("Error en createCategory:", error);
    
    if (error.code === 11000) {
      return res.status(400).json({ message: "Ya existe una categoría con ese nombre" });
    }
    
    res.status(500).json({ message: "Error al crear categoría" });
  }
};

/**
 * PUT /api/categories/:id
 * Actualiza una categoría
 */
categoryController.updateCategory = async (req, res) => {
  try {
    const { name, type, icon, color } = req.body;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, type, icon, color },
      { new: true, runValidators: true }
    ).select("-__v");

    if (!category) {
      return res.status(404).json({ message: "Categoría no encontrada" });
    }

    res.json({
      message: "Categoría actualizada exitosamente",
      category
    });
  } catch (error) {
    console.error("Error en updateCategory:", error);
    
    if (error.code === 11000) {
      return res.status(400).json({ message: "Ya existe una categoría con ese nombre" });
    }
    
    res.status(500).json({ message: "Error al actualizar categoría" });
  }
};

/**
 * DELETE /api/categories/:id
 * Elimina una categoría
 */
categoryController.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return res.status(404).json({ message: "Categoría no encontrada" });
    }

    res.json({ message: "Categoría eliminada exitosamente" });
  } catch (error) {
    console.error("Error en deleteCategory:", error);
    res.status(500).json({ message: "Error al eliminar categoría" });
  }
};

export default categoryController;