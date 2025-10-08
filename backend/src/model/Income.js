import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "El usuario es obligatorio"]
  },
  amount: {
    type: Number,
    required: [true, "El monto es obligatorio"],
    min: [0, "El monto no puede ser negativo"]
  },
  description: {
    type: String,
    required: [true, "La descripción es obligatoria"],
    trim: true,
    maxLength: [200, "La descripción no puede exceder los 200 caracteres"]
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "La categoría es obligatoria"]
  },
  date: {
    type: Date,
    required: [true, "La fecha es obligatoria"],
    default: Date.now
  },
  source: {
    type: String,
    enum: ["salary", "bonus", "freelance", "investment", "other"],
    default: "other"
  }
}, {
  timestamps: true
});

export default mongoose.model("Income", incomeSchema);