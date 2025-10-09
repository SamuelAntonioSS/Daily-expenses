import express from "express";
import cors from "cors";
import morgan from "morgan";

// Importar rutas
import categoryRoutes from "./src/routes/category.routes.js";
import expenseRoutes from "./src/routes/expense.routes.js";
import incomeRoutes from "./src/routes/income.routes.js";
import dashboardRoutes from "./src/routes/dashboard.routes.js";
import reportRoutes from "./src/routes/report.routes.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Ruta de bienvenida
app.get("/", (req, res) => {
  res.json({
    message: "🚀 API de Control de Gastos",
    version: "1.0.0",
    endpoints: {
      categories: "/api/categories",
      expenses: "/api/expenses",
      incomes: "/api/incomes",
      dashboard: "/api/dashboard",
      reports: "/api/reports"
    }
  });
});

// Rutas
// ❌ ELIMINAR: app.use("/api/auth", authRoutes);
// ❌ ELIMINAR: app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/incomes", incomeRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ message: "Ruta no encontrada" });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Error interno del servidor" });
});

export default app;