import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "El usuario es obligatorio"]
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "La categoría es obligatoria"]
  },
  amount: {
    type: Number,
    required: [true, "El monto del presupuesto es obligatorio"],
    min: [0, "El monto no puede ser negativo"]
  },
  month: {
    type: Number,
    required: [true, "El mes es obligatorio"],
    min: 1,
    max: 12
  },
  year: {
    type: Number,
    required: [true, "El año es obligatorio"]
  },
  spent: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Índice compuesto para evitar duplicados de presupuesto por usuario, categoría, mes y año
budgetSchema.index({ user: 1, category: 1, month: 1, year: 1 }, { unique: true });

export default mongoose.model("Budget", budgetSchema);