import { useState } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";
import { FiBookOpen, FiUser, FiCalendar, FiFileText, FiPlus } from "react-icons/fi";
import BackButton from "../components/BackButton";

export default function CreateBook() {
  const [bookDetails, setBookDetails] = useState({ title: "", author: "", publishYear: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  function handleInputChange(event) { setBookDetails((prev) => ({ ...prev, [event.target.name]: event.target.value })); }

  async function handleSaveBook(event) {
    event.preventDefault();
    if (!bookDetails.title.trim() || !bookDetails.author.trim() || !bookDetails.publishYear) {
      toast.error("Please complete the title, author and publication year."); return;
    }
    setLoading(true);
    try {
      await axios.post("https://bookverse-alan.vercel.app/books", bookDetails);
      toast.success("Book added to your library");
      navigate("/");
    } catch (error) {
      console.error("Error adding book:", error);
      toast.error(error.response?.data?.message || "Could not add the book.");
    } finally { setLoading(false); }
  }

  return (
    <div className="form-page">
      <BackButton />
      <div className="form-heading"><div className="eyebrow">GROW YOUR COLLECTION</div><h1>Add a new book<span>.</span></h1><p>Save a new title to your personal library.</p></div>
      <form className="editor-card" onSubmit={handleSaveBook}>
        <div className="editor-card-heading"><span className="editor-icon"><FiBookOpen /></span><div><h2>Book information</h2><p>Tell us a little about this title.</p></div></div>
        <label className="field-label">Book title <span>*</span><div className="input-wrap"><FiBookOpen /><input name="title" value={bookDetails.title} onChange={handleInputChange} placeholder="e.g. The Midnight Library" required /></div></label>
        <label className="field-label">Author <span>*</span><div className="input-wrap"><FiUser /><input name="author" value={bookDetails.author} onChange={handleInputChange} placeholder="e.g. Matt Haig" required /></div></label>
        <label className="field-label">Publication year <span>*</span><div className="input-wrap"><FiCalendar /><input name="publishYear" type="number" min="0" max="9999" value={bookDetails.publishYear} onChange={handleInputChange} placeholder="e.g. 2020" required /></div></label>
        <label className="field-label">Notes <small>OPTIONAL</small><div className="input-wrap textarea-wrap"><FiFileText /><textarea name="notes" rows="4" value={bookDetails.notes} onChange={handleInputChange} placeholder="Add your thoughts, genre, or anything you want to remember..." /></div></label>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => navigate("/")}>Cancel</button><button className="primary-button" disabled={loading} type="submit"><FiPlus /> {loading ? "Saving..." : "Add to library"}</button></div>
      </form>
    </div>
  );
}
