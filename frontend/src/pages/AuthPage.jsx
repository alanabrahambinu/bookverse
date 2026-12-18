import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { FiBookOpen, FiMail, FiLock, FiUser, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isSignup = location.pathname === "/signup";
  const { login, signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSignup && password !== confirmPassword) {
      toast.error("Your passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      if (isSignup) await signup(name, email, password);
      else await login(email, password);
      toast.success(isSignup ? "Your BOOKVERSE account is ready!" : "Welcome back!");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Authentication failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="bv-auth">
      <div className="bv-auth-glow bv-auth-glow-one" />
      <div className="bv-auth-glow bv-auth-glow-two" />
      <section className="bv-auth-card">
        <Link to="/" className="bv-auth-brand">
          <span className="bv-auth-logo"><FiBookOpen /></span>
          <span><strong>BOOKVERSE</strong><small>YOUR DIGITAL LIBRARY</small></span>
        </Link>

        <div className="bv-auth-heading">
          <span className="bv-auth-eyebrow">{isSignup ? "START YOUR READING JOURNEY" : "WELCOME BACK"}</span>
          <h1>{isSignup ? "Create your account." : "Your library awaits."}</h1>
          <p>{isSignup ? "Build a personal space for every story you love." : "Sign in to continue where your next chapter begins."}</p>
        </div>

        <form onSubmit={handleSubmit} className="bv-auth-form">
          {isSignup && (
            <label className="bv-auth-field">
              <span>Full name</span>
              <span className="bv-auth-input"><FiUser /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" required maxLength={60} /></span>
            </label>
          )}
          <label className="bv-auth-field">
            <span>Email address</span>
            <span className="bv-auth-input"><FiMail /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></span>
          </label>
          <label className="bv-auth-field">
            <span>Password</span>
            <span className="bv-auth-input"><FiLock /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} required /></span>
          </label>
          {isSignup && (
            <label className="bv-auth-field">
              <span>Confirm password</span>
              <span className="bv-auth-input"><FiLock /><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Enter your password again" autoComplete="new-password" minLength={8} required /></span>
            </label>
          )}

          <button className="bv-auth-submit" type="submit" disabled={busy}>
            {busy ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
            {!busy && <FiArrowRight />}
          </button>
        </form>

        <div className="bv-auth-switch">
          {isSignup ? "Already have an account?" : "New to BOOKVERSE?"}
          <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link>
        </div>
        <p className="bv-auth-terms">By continuing, you agree to use BOOKVERSE responsibly and keep your account credentials private.</p>
      </section>
      <div className="bv-auth-footer">A quieter place for your next chapter. <span>© BOOKVERSE</span></div>
    </main>
  );
}
