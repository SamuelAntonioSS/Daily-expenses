import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "El nombre de la categoría es obligatorio"],
    trim: true,
    unique: true,
    maxLength: [50, "El nombre no puede exceder los 50 caracteres"]
  },
  type: {
    type: String,
    enum: ["expense", "income"],
    required: [true, "El tipo de categoría es obligatorio"]
  },
  icon: {
    type: String,
    default: "default"
  },
  color: {
    type: String,
    default: "#000000"
  }
}, {
  timestamps: true
});

export default mongoose.model("Category", categorySchema);