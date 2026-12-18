
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiBookOpen, FiStar, FiRefreshCw } from "react-icons/fi";

const API = "https://bookverse-alan.vercel.app";

export default function AISummaries() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    axios
      .get(`${API}/books`)
      .then((response) => {
        if (!active) return;
        const data = response.data;
        setBooks(Array.isArray(data) ? data : data.books || []);
      })
      .catch(() => {
        if (active) setError("Unable to load books. Check that the backend is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page-container">
      <h1>AI Book Summaries</h1>
      <p>Generate and explore AI-powered summaries of your books.</p>

      {loading && <p>Loading books...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && books.length === 0 && (
        <p>No books found. Add a book to get started.</p>
      )}

      <div className="books-grid">
        {books.map((book) => (
          <article className="book-card" key={book._id}>
            <h3>{book.title || "Untitled book"}</h3>
            <p>{book.author || "Unknown author"}</p>
            <p>
              {book.summary ||
                book.description ||
                "No summary is available for this book yet."}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
