import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/userModel.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

function createToken(userId) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing from backend .env");
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

// Sign up / create account
router.post("/signup", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "An account with this email already exists. Please sign in." });

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword });
    return res.status(201).json({ token: createToken(user._id.toString()), user: publicUser(user) });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ message: "Could not create your account. Please try again." });
  }
});

// Sign in / existing account
router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });

    const user = await User.findOne({ email });
    const valid = user && await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Incorrect email or password." });

    return res.status(200).json({ token: createToken(user._id.toString()), user: publicUser(user) });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Could not sign in. Please try again." });
  }
});

router.get("/me", requireAuth, (req, res) => {
  return res.status(200).json({ user: publicUser(req.user) });
});

export default router;
