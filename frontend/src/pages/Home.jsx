
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";

import { Link, useLocation, useNavigate } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";

import {
  FiBookOpen,
  FiHeart,
  FiPlus,
  FiSearch,
  FiArrowUpRight,
  FiGrid,
  FiRefreshCw,
  FiX,
  FiStar,
} from "react-icons/fi";

import BookCard from "../components/BookCard";
import Spinner from "../components/Spinner";

const API = "https://bookverse-alan.vercel.app";

export default function HomePage() {
  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [favoriteBookIds, setFavoriteBookIds] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("favoriteBookIds") || "[]"
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const searchInputRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  // --------------------------------------------------
  // PAGE DETECTION
  // --------------------------------------------------

  const showFavoritesOnly =
    location.pathname === "/favorites" ||
    new URLSearchParams(location.search).get("favorites") === "true";

  const isOverview = location.pathname === "/";
  const isLibraryPage = location.pathname === "/library";

  // --------------------------------------------------
  // FETCH BOOKS FROM BACKEND
  // --------------------------------------------------

  const fetchBooks = useCallback(async (showToast = false) => {
    setLoading(true);

    try {
      const response = await axios.get(`${API}/books`);

      const fetchedBooks = Array.isArray(response.data.books)
        ? response.data.books
        : [];

      setBooks(fetchedBooks);

      if (showToast) {
        toast.success("Library refreshed successfully.");
      }
    } catch (error) {
      console.error("Error fetching books:", error);

      toast.error(
        error.response?.data?.message ||
          "Could not load books. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // --------------------------------------------------
  // SAVE FAVORITES TO LOCAL STORAGE
  // --------------------------------------------------

  useEffect(() => {
    localStorage.setItem(
      "favoriteBookIds",
      JSON.stringify(favoriteBookIds)
    );
  }, [favoriteBookIds]);

  // --------------------------------------------------
  // CTRL + K SEARCH SHORTCUT
  // --------------------------------------------------

  useEffect(() => {
    function handleKeyboardShortcut(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        searchInputRef.current?.focus();
      }

      if (event.key === "Escape") {
        if (document.activeElement === searchInputRef.current) {
          setSearchTerm("");
          searchInputRef.current?.blur();
        }
      }
    }

    window.addEventListener("keydown", handleKeyboardShortcut);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyboardShortcut
      );
    };
  }, []);

  // --------------------------------------------------
  // SEARCH AND FILTER BOOKS
  // --------------------------------------------------

  const filteredBooks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return books.filter((book) => {
      const title = (book.title || "").toLowerCase();
      const author = (book.author || "").toLowerCase();

      const matchesSearch =
        title.includes(query) || author.includes(query);

      const matchesFavorite =
        !showFavoritesOnly ||
        favoriteBookIds.includes(book._id);

      return matchesSearch && matchesFavorite;
    });
  }, [
    books,
    searchTerm,
    showFavoritesOnly,
    favoriteBookIds,
  ]);

  // --------------------------------------------------
  // TOGGLE FAVORITE
  // --------------------------------------------------

  function handleToggleFavorite(bookId) {
    setFavoriteBookIds((current) => {
      const alreadyFavorite = current.includes(bookId);

      const updated = alreadyFavorite
        ? current.filter((id) => id !== bookId)
        : [...current, bookId];

      if (alreadyFavorite) {
        toast.info("Removed from favorites.");
      } else {
        toast.success("Added to favorites.");
      }

      return updated;
    });
  }

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

  function handleFavoritesNavigation() {
    if (showFavoritesOnly) {
      navigate("/library");
    } else {
      navigate("/favorites");
    }
  }

  function handleExploreCollection() {
    navigate("/library");
  }

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const favoriteCount = books.filter((book) =>
    favoriteBookIds.includes(book._id)
  ).length;

  const latestBook = useMemo(() => {
    return [...books].sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )[0];
  }, [books]);

  // --------------------------------------------------
  // PAGE CONTENT
  // --------------------------------------------------

  return (
    <div className="home-page">

      {/* WELCOME HEADER */}

      <section className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />

            {showFavoritesOnly
              ? "YOUR SAVED COLLECTION"
              : isOverview
              ? "YOUR PERSONAL READING SPACE"
              : "YOUR BOOK COLLECTION"}
          </div>

          <h1>
            {showFavoritesOnly
              ? "Your favorites"
              : isOverview
              ? "Your library"
              : "My Library"}

            <span>.</span>
          </h1>

          <p className="page-subtitle">
            {showFavoritesOnly
              ? "All the stories you have saved in one place."
              : "A little space for the stories, ideas and worlds you love."}
          </p>
        </div>

        <Link
          to="/books/create"
          className="primary-button"
        >
          <FiPlus />
          Add a book
        </Link>
      </section>

      {/* DASHBOARD STATISTICS */}

      {isOverview && (
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple">
              <FiBookOpen />
            </div>

            <div className="stat-copy">
              <span>Total books</span>
              <strong>{books.length}</strong>
              <small>In your collection</small>
            </div>

            <span className="stat-decoration">01</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon pink">
              <FiHeart />
            </div>

            <div className="stat-copy">
              <span>Favorites</span>
              <strong>{favoriteCount}</strong>
              <small>Books you love</small>
            </div>

            <span className="stat-decoration">02</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon cyan">
              <FiStar />
            </div>

            <div className="stat-copy">
              <span>AI summaries</span>
              <strong>{books.length}</strong>
              <small>Available to explore</small>
            </div>

            <span className="stat-decoration">03</span>
          </div>

        </section>
      )}

      {/* SPOTLIGHT SECTION */}

      {isOverview && (
        <section className="spotlight">

          <div className="spotlight-orb orb-one" />
          <div className="spotlight-orb orb-two" />

          <div className="spotlight-content">

            <div className="spotlight-kicker">
              <FiStar />
              A LIBRARY THAT THINKS WITH YOU
            </div>

            <h2>
              Every book has
              <br />
              a story worth <em>discovering.</em>
            </h2>

            <p>
              Open a book to explore its AI-generated summary,
              revisit its details, or simply find your next favorite.
            </p>

            <button
              type="button"
              className="text-link"
              onClick={handleExploreCollection}
            >
              Explore your collection
              <FiArrowUpRight />
            </button>

          </div>

          <div
            className="spotlight-art"
            aria-hidden="true"
          >
            <div className="floating-book book-back">
              <span>
                IDEAS
                <br />
                & STORIES
              </span>
            </div>

            <div className="floating-book book-front">
              <span>
                THE
                <br />
                <b>ART OF</b>
                <br />
                READING
              </span>

              <i>BOOKVERSE</i>
            </div>

            <div className="art-glow" />
          </div>

        </section>
      )}

      {/* LATEST BOOK */}

      {isOverview && latestBook && (
        <section className="latest-book-section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">RECENTLY ADDED</div>
              <h2>Continue exploring</h2>
            </div>
          </div>

          <div className="latest-book-card">
            <div>
              <strong>{latestBook.title}</strong>
              <p>by {latestBook.author}</p>
            </div>

            <Link
              to={`/books/details/${latestBook._id}`}
              className="secondary-button"
            >
              View book
              <FiArrowUpRight />
            </Link>
          </div>
        </section>
      )}

      {/* BOOK COLLECTION */}

      <section
        className="collection-section"
        id="book-collection"
      >

        <div className="section-heading">

          <div>
            <div className="eyebrow">
              {showFavoritesOnly
                ? "YOUR FAVORITE BOOKS"
                : "CURATED BY YOU"}
            </div>

            <h2>
              {showFavoritesOnly
                ? "Saved favorites"
                : "Your collection"}
            </h2>
          </div>

          <span className="result-count">
            {filteredBooks.length}{" "}
            {filteredBooks.length === 1 ? "BOOK" : "BOOKS"}
          </span>

        </div>

        {/* TOOLBAR */}

        <div className="toolbar">

          <div className="search-box">

            <FiSearch />

            <input
              ref={searchInputRef}
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search by title or author..."
              aria-label="Search books"
            />

            {searchTerm && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}

            <kbd>Ctrl K</kbd>

          </div>

          {/* FAVORITES FILTER */}

          <button
            type="button"
            className={`filter-button ${
              showFavoritesOnly ? "selected" : ""
            }`}
            onClick={handleFavoritesNavigation}
          >
            <FiHeart />

            Favorites

            {showFavoritesOnly && <FiX />}
          </button>

          {/* REFRESH */}

          <button
            type="button"
            className="icon-button"
            onClick={() => fetchBooks(true)}
            disabled={loading}
            aria-label="Refresh books"
            title="Refresh library"
          >
            <FiRefreshCw
              className={loading ? "refresh-spinning" : ""}
            />
          </button>

        </div>

        {/* LOADING */}

        {loading ? (

          <Spinner />

        ) : filteredBooks.length === 0 ? (

          /* EMPTY STATE */

          <div className="empty-state">

            <div className="empty-icon">
              <FiGrid />
            </div>

            <h3>
              {searchTerm || showFavoritesOnly
                ? "No matching books"
                : "Your library is waiting"}
            </h3>

            <p>
              {searchTerm
                ? "Try another search or clear your search."
                : showFavoritesOnly
                ? "You haven't saved any favorite books yet."
                : "Add your first book and start building your personal collection."}
            </p>

            {searchTerm ? (

              <button
                type="button"
                className="secondary-button"
                onClick={() => setSearchTerm("")}
              >
                Clear search
              </button>

            ) : showFavoritesOnly ? (

              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate("/library")}
              >
                View all books
              </button>

            ) : (

              <Link
                to="/books/create"
                className="primary-button"
              >
                <FiPlus />
                Add your first book
              </Link>

            )}

          </div>

        ) : (

          /* BOOK CARDS */

          <div className="books-grid">

            {filteredBooks.map((book, index) => (

              <BookCard
                key={book._id}
                book={book}
                index={index}
                isFavorite={favoriteBookIds.includes(book._id)}
                onToggleFavorite={handleToggleFavorite}
              />

            ))}

          </div>

        )}

      </section>

    </div>
  );
}
