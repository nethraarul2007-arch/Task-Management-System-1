require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "Task Management API is running" });
});
app.use("/api/tasks", taskRoutes);

// Error handling (must come after the routes)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start the server only after the database is connected
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
