import DiscoveryRoute from "./routes/discoveryRoutes.js";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";

import BooksRoute from "./routes/bookRoutes.js";
import AuthRoute from "./routes/authRoutes.js";

const PORT = process.env.PORT || 8000;
const MONGO_URI = process.env.MONGO_URI;

const app = express();

app.use(express.json({ limit: "2mb" }));
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use("/auth", AuthRoute);
app.use("/books", BooksRoute);
app.use("/api/discovery", DiscoveryRoute);

app.get("/", (_req, res) => {
  res.status(200).send("BOOKVERSE backend is running.");
});

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("Error connecting to MongoDB:", error.message);
    process.exit(1);
  });
