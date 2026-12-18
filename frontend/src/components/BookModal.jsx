import { useEffect, useState } from "react";
import axios from "axios";
import { FiX, FiStar, FiBookOpen, FiUser, FiCalendar, FiAlertCircle } from "react-icons/fi";
import Spinner from "./Spinner";

export default function BookModal({ book, onClose }) {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function fetchSummary() {
      setLoading(true); setError(""); setSummary("");
      try {
        const response = await axios.get(`https://bookverse-alan.vercel.app/books/${book._id}/summary`);
        if (active) setSummary(response.data.summary || "No summary was returned.");
      } catch (err) {
        console.error("Error fetching book summary:", err);
        if (active) { setError("The AI summary could not be loaded. Check your Gemini configuration and try again."); setSummary(""); }
      } finally { if (active) setLoading(false); }
    }
    fetchSummary();
    return () => { active = false; };
  }, [book._id]);

  useEffect(() => {
    function onKeyDown(event) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="summary-modal" role="dialog" aria-modal="true" aria-labelledby="summary-title" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><FiX /></button>
        <div className="modal-cover-mini"><FiBookOpen /></div>
        <div className="modal-kicker"><FiStar /> GEMINI AI BOOK INSIGHT</div>
        <h2 id="summary-title">{book.title}</h2>
        <div className="modal-book-meta"><span><FiUser /> {book.author}</span><span><FiCalendar /> {book.publishYear}</span></div>
        <div className="summary-divider" />
        <h3>About this book</h3>
        {loading ? <div className="summary-loading"><Spinner /><span>Generating your book insight...</span></div>
          : error ? <div className="summary-error"><FiAlertCircle />{error}</div>
          : <p className="summary-text">{summary}</p>}
        {book.notes && <div className="reader-notes"><strong>Your notes</strong><p>{book.notes}</p></div>}
        <div className="modal-bottom"><span>AI-generated summary · May contain inaccuracies</span><button className="secondary-button" onClick={onClose}>Close</button></div>
      </section>
    </div>
  );
}
