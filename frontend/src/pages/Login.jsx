import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LifeBuoy, Mail, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const loggedIn = await login(form.email, form.password);
      navigate(loggedIn.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Unable to log in. Check the API server."); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell">
    <section className="auth-panel">
      <Link to="/login" className="brand auth-brand"><span className="brand-icon"><LifeBuoy size={21}/></span><span>HelpDesk<span className="brand-dot">.</span></span></Link>
      <div className="auth-heading"><span className="eyebrow">WELCOME BACK</span><h1>Sign in to your account</h1><p>Manage your support requests in one place.</p></div>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={submit} className="form">
        <label>Email address</label><div className="input-wrap"><Mail size={18}/><input type="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
        <label>Password</label><div className="input-wrap"><LockKeyhole size={18}/><input type="password" required placeholder="Enter your password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div>
        <button className="btn primary full" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="auth-switch">Don't have an account? <Link to="/register">Create account</Link></p>
      <p className="auth-footnote">Admin accounts are provisioned by the system administrator.</p>
    </section>
    <aside className="auth-art"><div className="art-content"><span className="art-pill">SUPPORT MADE SIMPLE</span><h2>Every issue deserves<br/>a clear answer.</h2><p>Raise a request, follow progress, and stay connected with your support team.</p><div className="art-stat"><strong>One workspace.</strong><span>From first message to resolution.</span></div></div></aside>
  </main>;
}
