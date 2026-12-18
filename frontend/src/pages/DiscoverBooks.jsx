import { useState } from "react";
import { FiSearch, FiBookOpen, FiDownload, FiExternalLink, FiPlus, FiLoader } from "react-icons/fi";
import { toast } from "react-toastify";
import { addDiscoveredBook, discoverBooks } from "../services/bookDiscovery";

export default function DiscoverBooks() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [addingId, setAddingId] = useState("");

  async function handleSearch(event) {
    event.preventDefault();
    if (!query.trim()) {
      toast.info("Enter a book title, author, ISBN, or keyword.");
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const data = await discoverBooks(query.trim());
      setBooks(Array.isArray(data.books) ? data.books : []);
      if (!data.books?.length) toast.info("No books found. Try a different search.");
    } catch (error) {
      console.error("Discover Books error:", error);
      setBooks([]);
      toast.error(error.response?.data?.message || "Could not search books. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(book) {
    const id = `${book.source}-${book.externalId}`;
    setAddingId(id);
    try {
      await addDiscoveredBook(book);
      toast.success(`"${book.title}" added to My Library.`);
    } catch (error) {
      if (error.response?.status === 409) toast.info("This book may already be in your library.");
      else toast.error(error.response?.data?.message || "Could not add this book.");
    } finally {
      setAddingId("");
    }
  }

  return (
    <section className="w-full">
      <div className="mb-7">
        <p className="text-xs font-semibold tracking-[0.22em] text-violet-400">BOOKVERSE DISCOVERY</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Discover your next chapter.</h1>
        <p className="mt-2 text-sm text-slate-400">Search books by title, author, ISBN or keyword across Google Books and Open Library.</p>
      </div>

      <form onSubmit={handleSearch} className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 focus-within:border-violet-500">
          <FiSearch className="shrink-0 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books, author, ISBN..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? <FiLoader className="animate-spin" /> : <FiSearch />}
          {loading ? "Searching..." : "Search books"}
        </button>
      </form>

      <p className="mb-6 text-xs text-slate-500">Reading and download options appear only when the provider reports an available edition.</p>

      {loading ? (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 text-sm text-slate-400">
          <FiLoader className="mr-2 animate-spin" /> Searching Google Books and Open Library...
        </div>
      ) : books.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {books.map((book, index) => {
            const id = `${book.source}-${book.externalId || index}`;
            return (
              <article key={id} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-lg">
                <div className="flex gap-4">
                  <div className="flex h-36 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-800">
                    {book.coverUrl ? <img src={book.coverUrl} alt={book.title} className="h-full w-full object-cover" /> : <FiBookOpen className="text-3xl text-slate-500" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="line-clamp-2 font-semibold text-white">{book.title}</h2>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-400">{book.author}</p>
                    <p className="mt-2 text-xs text-slate-500">{book.publishYear || "Publication year unavailable"}</p>
                    <span className="mt-3 inline-block rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-[10px] text-violet-300">{book.source}</span>
                  </div>
                </div>
                {book.description && <p className="mt-4 line-clamp-3 text-xs leading-5 text-slate-400">{book.description}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {(book.readUrl || book.previewLink) && (
                    <a href={book.readUrl || book.previewLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/15 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-600/25">
                      <FiBookOpen /> Read online
                    </a>
                  )}
                  {book.downloadUrl && (
                    <a href={book.downloadUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600/15 px-3 py-2 text-xs font-medium text-blue-300 hover:bg-blue-600/25">
                      <FiDownload /> Download
                    </a>
                  )}
                  {book.infoLink && (
                    <a href={book.infoLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-slate-700/60 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700">
                      <FiExternalLink /> Book details
                    </a>
                  )}
                  <button type="button" disabled={addingId === id} onClick={() => handleAdd(book)} className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 px-3 py-2 text-xs text-violet-300 hover:bg-violet-500/10 disabled:opacity-50">
                    <FiPlus /> {addingId === id ? "Adding..." : "Add to library"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 text-center">
          <FiBookOpen className="mb-3 text-3xl text-violet-400" />
          <h2 className="text-base font-medium text-white">{searched ? "No books found" : "Explore book catalogues"}</h2>
          <p className="mt-2 max-w-md text-xs text-slate-500">{searched ? "Try another title, author name, ISBN, or keyword." : "Try a title, author's name, ISBN or topic."}</p>
        </div>
      )}
    </section>
  );
}
