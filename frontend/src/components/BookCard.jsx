import { useState } from "react";
import { Link } from "react-router";
import {
  FiHeart, FiEye, FiEdit2, FiTrash2, FiArrowUpRight,
  FiBookOpen, FiDownload, FiExternalLink
} from "react-icons/fi";
import BookModal from "./BookModal";

const palettes = ["cover-violet", "cover-blue", "cover-rose", "cover-amber", "cover-teal"];

export default function BookCard({ book, isFavorite, onToggleFavorite, index = 0 }) {
  const [showModal, setShowModal] = useState(false);
  const palette = palettes[index % palettes.length];
  const initials = (book.title || "B")
    .split(" ").slice(0, 2).map((word) => word[0]).join("").toUpperCase();

  const readUrl = book.readUrl || book.previewLink || "";
  const downloadUrl = book.downloadUrl || "";

  return (
    <article className="book-card">
      <div className={`book-cover ${palette}`}>
        <div className="cover-grain" />
        <button
          type="button"
          className={`favorite-button ${isFavorite ? "is-favorite" : ""}`}
          onClick={() => onToggleFavorite(book._id)}
          aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
        >
          <FiHeart />
        </button>
        <div className="cover-decoration"><span>{initials}</span></div>
        <div className="cover-title">
          <small>THE BOOK</small><strong>{book.title}</strong><i>{book.author}</i>
        </div>
        <div className="cover-footer">BOOKVERSE EDITION</div>
      </div>

      <div className="book-card-body">
        <div className="book-meta">
          <span className="book-year">{book.publishYear || "Year unknown"}</span>
          <span className="book-type"><FiBookOpen /> In your library</span>
        </div>
        <h3 title={book.title}>{book.title}</h3>
        <p className="book-author">by {book.author}</p>

        <div className="book-actions">
          <button type="button" className="action-main" onClick={() => setShowModal(true)}>
            <FiEye /> Read summary
          </button>
          <div className="action-icons">
            {readUrl && (
              <a href={readUrl} target="_blank" rel="noreferrer" title="Read online" aria-label="Read online">
                <FiBookOpen />
              </a>
            )}
            {downloadUrl && (
              <a href={downloadUrl} target="_blank" rel="noreferrer" title={`Download ${book.downloadFormat || "book"}`} aria-label="Download book">
                <FiDownload />
              </a>
            )}
            {book.infoLink && (
              <a href={book.infoLink} target="_blank" rel="noreferrer" title="View provider details" aria-label="View provider details">
                <FiExternalLink />
              </a>
            )}
            <Link to={`/books/details/${book._id}`} title="Details"><FiArrowUpRight /></Link>
            <Link to={`/books/edit/${book._id}`} title="Edit"><FiEdit2 /></Link>
            <Link to={`/books/delete/${book._id}`} title="Delete"><FiTrash2 /></Link>
          </div>
        </div>

        {!readUrl && !downloadUrl && (
          <p className="book-author" style={{ marginTop: 8 }}>
            Online reading or download is not listed by the provider for this edition.
          </p>
        )}
      </div>

      {showModal && <BookModal book={book} onClose={() => setShowModal(false)} />}
    </article>
  );
}
