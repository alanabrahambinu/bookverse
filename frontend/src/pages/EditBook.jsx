import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";
import { FiBookOpen, FiUser, FiCalendar, FiFileText, FiSave } from "react-icons/fi";
import BackButton from "../components/BackButton";
import Spinner from "../components/Spinner";

export default function EditBook() {
  const [bookDetails, setBookDetails] = useState({ title: "", author: "", publishYear: "", notes: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    let active = true;
    async function fetchBookDetails() {
      try {
        const response = await axios.get(`https://bookverse-alan.vercel.app/books/${id}`);
        const { title, author, publishYear, notes = "" } = response.data;
        if (active) setBookDetails({ title, author, publishYear, notes });
      } catch (error) {
        console.error("Error fetching book details:", error);
        toast.error("Could not load this book.");
      } finally { if (active) setLoading(false); }
    }
    fetchBookDetails();
    return () => { active = false; };
  }, [id]);

  function handleInputChange(event) { setBookDetails((prev) => ({ ...prev, [event.target.name]: event.target.value })); }
  async function handleEditBook(event) {
    event.preventDefault(); setSaving(true);
    try {
      await axios.put(`https://bookverse-alan.vercel.app/books/${id}`, bookDetails);
      toast.success("Book details updated"); navigate("/");
    } catch (error) {
      console.error("Error editing book:", error);
      toast.error(error.response?.data?.message || "Could not update the book.");
    } finally { setSaving(false); }
  }

  if (loading) return <Spinner />;
  return (
    <div className="form-page">
      <BackButton />
      <div className="form-heading"><div className="eyebrow">REFINE YOUR COLLECTION</div><h1>Edit book<span>.</span></h1><p>Update the details whenever your library changes.</p></div>
      <form className="editor-card" onSubmit={handleEditBook}>
        <div className="editor-card-heading"><span className="editor-icon"><FiSave /></span><div><h2>Book information</h2><p>Make your changes below.</p></div></div>
        <label className="field-label">Book title <span>*</span><div className="input-wrap"><FiBookOpen /><input name="title" value={bookDetails.title} onChange={handleInputChange} required /></div></label>
        <label className="field-label">Author <span>*</span><div className="input-wrap"><FiUser /><input name="author" value={bookDetails.author} onChange={handleInputChange} required /></div></label>
        <label className="field-label">Publication year <span>*</span><div className="input-wrap"><FiCalendar /><input name="publishYear" type="number" value={bookDetails.publishYear} onChange={handleInputChange} required /></div></label>
        <label className="field-label">Notes <small>OPTIONAL</small><div className="input-wrap textarea-wrap"><FiFileText /><textarea name="notes" rows="4" value={bookDetails.notes} onChange={handleInputChange} /></div></label>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => navigate("/")}>Cancel</button><button className="primary-button" type="submit" disabled={saving}><FiSave /> {saving ? "Saving..." : "Save changes"}</button></div>
      </form>
    </div>
  );
}
