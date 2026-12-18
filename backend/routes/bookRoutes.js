import express from "express";
import { GoogleGenAI } from "@google/genai";
import { Book } from "../models/bookModel.js";

const router = express.Router();
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

async function generateBookSummary(book) {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not configured");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const prompt = `Write a crisp, spoiler-free summary of this book in 2 to 3 sentences.\nTitle: ${book.title}\nAuthor: ${book.author}\nPublished year: ${book.publishYear || "Unknown"}`;
  const response = await ai.models.generateContent({ model: GEMINI_MODEL, contents: prompt });
  return response.text?.trim() || "";
}

router.get("/", async (_req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    return res.status(200).json({ count: books.length, books });
  } catch (error) {
    console.error("Error fetching books:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

router.get("/:id/summary", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    const summary = await generateBookSummary(book);
    if (!summary) return res.status(502).json({ message: "No summary was generated" });
    return res.status(200).json({ summary });
  } catch (error) {
    console.error("Error generating book summary:", error);
    return res.status(500).json({ message: "Error generating book summary", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    return res.status(200).json(book);
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const payload = req.body || {};
    if (!String(payload.title || "").trim() || !String(payload.author || "").trim()) {
      return res.status(400).json({ message: "Book title and author are required." });
    }
    const book = await Book.create({
      title: String(payload.title).trim(),
      author: String(payload.author).trim(),
      publishYear: Number(payload.publishYear) || null,
      notes: payload.notes || "",
      source: payload.source || "Manual",
      externalId: payload.externalId || "",
      coverUrl: payload.coverUrl || "",
      previewLink: payload.previewLink || "",
      readUrl: payload.readUrl || "",
      downloadUrl: payload.downloadUrl || "",
      infoLink: payload.infoLink || "",
      isbn: payload.isbn || "",
      accessType: payload.accessType || "UNKNOWN",
      isPublicDomain: Boolean(payload.isPublicDomain),
    });
    return res.status(201).json(book);
  } catch (error) {
    console.error("Error creating book:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const allowed = ["title", "author", "publishYear", "notes"];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    const book = await Book.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ message: "Book not found" });
    return res.status(200).json(book);
  } catch (error) {
    console.error("Error updating book:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    return res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

export default router;
