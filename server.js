import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { PORT } from "./src/config/env.js";
import { DB } from "./src/database/mongodb.js";
import authRoutes from "./src/routes/authRoutes.js";
import servicesRoutes from "./src/routes/servicesRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Connect to database
DB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/services", servicesRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "Server is running" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  res.status(500).json({ message: err.message });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost`);
});
