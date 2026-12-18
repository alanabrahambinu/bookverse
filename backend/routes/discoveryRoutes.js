import express from "express";
import { searchBooks } from "../services/bookSearchService.js";

const router = express.Router();

router.get("/search", async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    if (!query) {
      return res.status(400).json({ message: "Enter a book title, author, ISBN, or keyword." });
    }

    const books = await searchBooks(query, page);
    return res.status(200).json({
      query,
      page,
      count: books.length,
      books,
      message: books.length ? undefined : "No matching books were found. Try another search.",
    });
  } catch (error) {
    console.error("Book discovery error:", error);
    return res.status(500).json({
      message: "Book search failed. Please try again.",
      error: error.message,
    });
  }
});

export default router;
