import "./App.css";
import "./auth.css";

import { NavLink, Route, Routes, Navigate, useLocation } from "react-router";
import { FiBookOpen, FiGrid, FiHeart, FiStar, FiLogOut, FiSearch } from "react-icons/fi";

import HomePage from "./pages/Home";
import CreateBook from "./pages/CreateBook";
import BookDetails from "./pages/BookDetails";
import EditBook from "./pages/EditBook";
import DeleteBook from "./pages/DeleteBook";
import AISummaries from "./pages/AISummaries";
import DiscoverBooks from "./pages/DiscoverBooks";
import AuthPage from "./pages/AuthPage";
import { useAuth } from "./context/AuthContext";

const navItems = [
  { to: "/", label: "Overview", icon: FiGrid, end: true },
  { to: "/library", label: "My Library", icon: FiBookOpen },
  { to: "/favorites", label: "Favorites", icon: FiHeart },
  { to: "/discover", label: "Discover Books", icon: FiSearch },
  { to: "/ai-summaries", label: "AI Summaries", icon: FiStar },
];

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="bv-auth-loading">Opening your reading space...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

function Sidebar() {
  const { user, logout } = useAuth();
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand">
        <span className="brand-mark"><FiBookOpen /></span>
        <span><strong>BOOKVERSE</strong><small>YOUR DIGITAL LIBRARY</small></span>
      </NavLink>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}>
            <Icon /><span>{label}</span>
            {label === "AI Summaries" && <span className="soon-tag">AI</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <span className="tip-icon"><FiStar /></span>
          <strong>Your reading space</strong>
          <p>Keep your favorite stories organized in one place.</p>
        </div>
        <div className="profile-row">
          <div className="avatar">{user?.name?.slice(0, 1)?.toUpperCase() || "B"}</div>
          <div className="bv-profile-name"><strong>{user?.name}</strong><small>{user?.email}</small></div>
          <button className="bv-logout" onClick={logout} title="Sign out" aria-label="Sign out"><FiLogOut /></button>
        </div>
      </div>
    </aside>
  );
}

function AppShell() {
  const { user } = useAuth();
  const location = useLocation();
  const authPage = ["/login", "/signup"].includes(location.pathname);

  if (authPage) return <AuthPage />;

  return (
    <ProtectedRoute>
      <div className="app-shell">
        <Sidebar />
        <main className="main-panel">
          <header className="topbar">
            <div className="breadcrumb"><span>Workspace</span><i>/</i><strong>BOOKVERSE</strong></div>
            <div className="topbar-actions">
              <span className="status-dot" /><span className="sync-label">Signed in as {user?.name}</span>
              <div className="top-avatar">{user?.name?.slice(0, 2)?.toUpperCase() || "BV"}</div>
            </div>
          </header>
          <div className="page-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/library" element={<HomePage />} />
              <Route path="/favorites" element={<HomePage />} />
              <Route path="/discover" element={<DiscoverBooks />} />
              <Route path="/ai-summaries" element={<AISummaries />} />
              <Route path="/books/create" element={<CreateBook />} />
              <Route path="/books/details/:id" element={<BookDetails />} />
              <Route path="/books/edit/:id" element={<EditBook />} />
              <Route path="/books/delete/:id" element={<DeleteBook />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          
<footer className="app-footer bv-footer">
  <div className="bv-footer-top">
    <strong>BOOKVERSE</strong>
    <span>Made for your next chapter.</span>
  </div>

  <div className="bv-footer-bottom">
    <div className="bv-developer">
      <span>Designed &amp; Developed by</span>
      <strong>Alan Abraham Binu</strong>

      <div className="bv-footer-links">
        <a
          href="https://github.com/alanabrahambinu"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>

        <span>|</span>

        <a
          href="https://alan-portfolio-q87y.vercel.app/index.html"
          target="_blank"
          rel="noopener noreferrer"
        >
          Portfolio
        </a>
      </div>
    </div>

    <p>© 2026 BOOKVERSE. All rights reserved.</p>
  </div>
</footer>

        </main>
      </div>
    </ProtectedRoute>
  );
}

export default function App() {
  return <AppShell />;
}
