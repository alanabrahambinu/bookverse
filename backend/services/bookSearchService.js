const GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes";
const OPEN_LIBRARY_URL = "https://openlibrary.org/search.json";

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeGoogleBook(item) {
  const info = item.volumeInfo || {};
  const access = item.accessInfo || {};
  const links = info.industryIdentifiers || [];

  const pdf = access.pdf || {};
  const epub = access.epub || {};
  const downloadLink =
    (pdf.isAvailable && pdf.downloadLink) ||
    (epub.isAvailable && epub.downloadLink) ||
    "";

  const previewLink = clean(info.previewLink);
  const readUrl = clean(access.webReaderLink) || previewLink;

  return {
    externalId: item.id,
    source: "Google Books",
    title: clean(info.title) || "Untitled",
    author: Array.isArray(info.authors) ? info.authors.join(", ") : "Unknown author",
    publishYear: Number.parseInt(String(info.publishedDate || "").slice(0, 4), 10) || null,
    description: clean(info.description),
    coverUrl: clean(info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail).replace(/^http:/, "https:"),
    previewLink,
    readUrl,
    downloadUrl: clean(downloadLink),
    infoLink: clean(info.infoLink),
    isbn: links.find((x) => x.type === "ISBN_13")?.identifier ||
          links.find((x) => x.type === "ISBN_10")?.identifier || "",
    accessType: access.viewability || "UNKNOWN",
    isPublicDomain: Boolean(access.publicDomain),
  };
}

function normalizeOpenLibraryBook(item) {
  const key = clean(item.key);
  const coverId = item.cover_i;
  const hasReadableEdition =
    item.ebook_access === "public" ||
    item.ebook_access === "borrowable" ||
    item.public_scan === true;

  const providerUrl = key ? `https://openlibrary.org${key}` : "";

  return {
    externalId: key,
    source: "Open Library",
    title: clean(item.title) || "Untitled",
    author: Array.isArray(item.author_name) ? item.author_name.join(", ") : "Unknown author",
    publishYear: Array.isArray(item.first_publish_year) ? item.first_publish_year[0] : (item.first_publish_year || null),
    description: "",
    coverUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : "",
    previewLink: hasReadableEdition ? providerUrl : "",
    readUrl: hasReadableEdition ? providerUrl : "",
    downloadUrl: "",
    infoLink: providerUrl,
    isbn: Array.isArray(item.isbn) ? item.isbn[0] : "",
    accessType: clean(item.ebook_access) || "UNKNOWN",
    isPublicDomain: item.ebook_access === "public" || item.public_scan === true,
  };
}

export async function searchBooks(query, page = 1) {
  const q = clean(query);
  if (!q) return [];

  const startIndex = Math.max(0, (Number(page) - 1) * 20);
  const googleUrl = `${GOOGLE_BOOKS_URL}?q=${encodeURIComponent(q)}&startIndex=${startIndex}&maxResults=20&printType=books`;
  const openUrl = `${OPEN_LIBRARY_URL}?q=${encodeURIComponent(q)}&page=${Math.max(1, Number(page) || 1)}&limit=20`;

  const [googleResult, openResult] = await Promise.allSettled([
    fetch(googleUrl).then(async (r) => {
      if (!r.ok) throw new Error(`Google Books returned ${r.status}`);
      return r.json();
    }),
    fetch(openUrl).then(async (r) => {
      if (!r.ok) throw new Error(`Open Library returned ${r.status}`);
      return r.json();
    }),
  ]);

  const googleBooks = googleResult.status === "fulfilled"
    ? (googleResult.value.items || []).map(normalizeGoogleBook)
    : [];
  const openBooks = openResult.status === "fulfilled"
    ? (openResult.value.docs || []).map(normalizeOpenLibraryBook)
    : [];

  const seen = new Set();
  return [...googleBooks, ...openBooks].filter((book) => {
    const key = `${book.title.toLowerCase()}|${book.author.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
