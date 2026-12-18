import { Link } from "react-router";
import { FiArrowLeft } from "react-icons/fi";
export default function BackButton({ destination = "/" }) {
  return <Link to={destination} className="back-link"><FiArrowLeft /> Back to library</Link>;
}
