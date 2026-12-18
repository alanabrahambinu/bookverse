import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";
import { FiAlertTriangle, FiTrash2 } from "react-icons/fi";
import BackButton from "../components/BackButton";

export default function DeleteBook() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  async function handleDeleteBook() {
    setLoading(true);
    try {
      await axios.delete(`https://bookverse-alan.vercel.app/books/${id}`);
      const favorites = JSON.parse(localStorage.getItem("favoriteBookIds") || "[]");
      localStorage.setItem("favoriteBookIds", JSON.stringify(favorites.filter((favoriteId) => favoriteId !== id)));
      toast.success("Book removed from your library");
      navigate("/");
    } catch (error) {
      console.error("Error deleting book:", error);
      toast.error(error.response?.data?.message || "Could not delete the book.");
      setLoading(false);
    }
  }

  return (
    <div className="form-page">
      <BackButton />
      <section className="delete-card">
        <div className="delete-icon"><FiAlertTriangle /></div>
        <div className="eyebrow">PLEASE CONFIRM</div>
        <h1>Remove this book<span>?</span></h1>
        <p>This action permanently deletes the book from your MongoDB library. This cannot be undone.</p>
        <div className="form-actions"><button className="secondary-button" onClick={() => navigate("/")}>Keep book</button><button className="danger-button" onClick={handleDeleteBook} disabled={loading}><FiTrash2 /> {loading ? "Deleting..." : "Yes, delete book"}</button></div>
      </section>
    </div>
  );
}
