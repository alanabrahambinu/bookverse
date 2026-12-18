
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";

import BooksRoute from "./routes/bookRoutes.js";
import AuthRoute from "./routes/authRoutes.js";
import DiscoveryRoute from "./routes/discoveryRoutes.js";

// Configuration
const PORT = process.env.PORT || 8000;
const MONGO_URI = process.env.MONGO_URI;

const app = express();

// MongoDB connection cache for Vercel serverless functions
let cachedConnection = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!MONGO_URI) {
    throw new Error("MONGO_URI is missing from environment variables");
  }

  if (!cachedConnection) {
    cachedConnection = mongoose.connect(MONGO_URI).catch((error) => {
      cachedConnection = null;
      throw error;
    });
  }

  await cachedConnection;
  return mongoose.connection;
}

// CORS configuration
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Middleware
app.use(express.json({ limit: "2mb" }));

// Ensure MongoDB is connected before processing API requests
app.use(async (_req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error.message);

    res.status(503).json({
      success: false,
      message: "Database connection unavailable",
    });
  }
});

// API Routes
app.use("/auth", AuthRoute);
app.use("/books", BooksRoute);
app.use("/api/discovery", DiscoveryRoute);

// Backend health check
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "BOOKVERSE backend is running!",
    environment: process.env.VERCEL ? "production" : "development",
  });
});

// Local development server
if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      console.log("Connected to MongoDB");

      app.listen(PORT, () => {
        console.log(`BOOKVERSE server running at http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error("Error connecting to MongoDB:", error.message);
      process.exit(1);
    });
}

// Export Express app for Vercel
export default app;

