import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import axios from "axios";
import { FiBookOpen, FiUser, FiCalendar, FiClock, FiEdit2 } from "react-icons/fi";
import BackButton from "../components/BackButton";
import Spinner from "../components/Spinner";

export default function BookDetails() {
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  useEffect(() => {
    let active = true;
    async function fetchBook() {
      try { const response = await axios.get(`https://bookverse-alan.vercel.app/books/${id}`); if (active) setBook(response.data); }
      catch (error) { console.error("Error fetching book:", error); }
      finally { if (active) setLoading(false); }
    }
    fetchBook();
    return () => { active = false; };
  }, [id]);

  if (loading) return <Spinner />;
  if (!book) return <div className="empty-state"><h3>Book not found</h3><BackButton /></div>;
  return (
    <div className="form-page details-page">
      <BackButton />
      <div className="form-heading"><div className="eyebrow">YOUR COLLECTION</div><h1>Book details<span>.</span></h1><p>All the information saved for this title.</p></div>
      <section className="details-card">
        <div className="details-cover"><FiBookOpen /><span>BOOKVERSE</span></div>
        <div className="details-main">
          <div className="detail-year">{book.publishYear}</div><h2>{book.title}</h2><p className="details-author">by {book.author}</p>
          <div className="details-notes"><h3>Your notes</h3><p>{book.notes || "No notes added yet."}</p></div>
          <div className="details-timestamps"><span><FiClock /> Created: {book.createdAt ? new Date(book.createdAt).toLocaleString() : "—"}</span><span><FiClock /> Updated: {book.updatedAt ? new Date(book.updatedAt).toLocaleString() : "—"}</span></div>
          <Link className="primary-button" to={`/books/edit/${book._id}`}><FiEdit2 /> Edit book</Link>
        </div>
      </section>
    </div>
  );
}
