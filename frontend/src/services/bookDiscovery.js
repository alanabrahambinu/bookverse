import axios from "axios";

const API = "https://bookverse-alan.vercel.app";

export async function discoverBooks(query, page = 1) {
  const response = await axios.get(`${API}/api/discovery/search`, {
    params: { q: query, page },
    timeout: 20000,
  });
  return response.data;
}

export async function addDiscoveredBook(book) {
  const response = await axios.post(`${API}/books`, {
    title: book.title,
    author: book.author || "Unknown author",
    publishYear: book.publishYear || null,
    notes: "",
    source: book.source,
    externalId: book.externalId,
    coverUrl: book.coverUrl,
    previewLink: book.previewLink,
    readUrl: book.readUrl,
    downloadUrl: book.downloadUrl,
    infoLink: book.infoLink,
    isbn: book.isbn,
    accessType: book.accessType,
    isPublicDomain: book.isPublicDomain,
  });
  return response.data;
}
