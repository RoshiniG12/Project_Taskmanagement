const express = require("express");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan("dev")); // Changed to 'dev' for cleaner logs
app.use(express.json());

// Import routes
const taskRoutes = require("./routes/taskRoutes");
app.use("/api/tasks", taskRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ 
    status: "OK", 
    message: "Task Management API is running",
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Task Management API",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      tasks: "/api/tasks"
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false,
    error: "Internal server error" 
  });
});

// 404 handler - FIXED: Use proper path pattern
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    error: "Route not found",
    path: req.originalUrl
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("🚀 Task Management API running on port " + PORT);
  console.log("📍 Health check: http://localhost:" + PORT + "/health");
  console.log("📍 API Base: http://localhost:" + PORT + "/api/tasks");
  console.log("📍 Frontend: http://localhost:3001/");
});
