import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LifeBuoy, User, Mail, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try { await register(form.name, form.email, form.password); navigate("/dashboard"); }
    catch (err) { setError(err.response?.data?.message || "Registration failed."); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell">
    <section className="auth-panel">
      <Link to="/login" className="brand auth-brand"><span className="brand-icon"><LifeBuoy size={21}/></span><span>HelpDesk<span className="brand-dot">.</span></span></Link>
      <div className="auth-heading"><span className="eyebrow">GET STARTED</span><h1>Create your account</h1><p>Submit and track your support requests.</p></div>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={submit} className="form">
        <label>Full name</label><div className="input-wrap"><User size={18}/><input required minLength="2" maxLength="80" placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
        <label>Email address</label><div className="input-wrap"><Mail size={18}/><input type="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
        <label>Password</label><div className="input-wrap"><LockKeyhole size={18}/><input type="password" required minLength="8" placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div>
        <button className="btn primary full" disabled={busy}>{busy ? "Creating account..." : "Create account"}</button>
      </form>
      <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
    </section>
    <aside className="auth-art"><div className="art-content"><span className="art-pill">YOUR SUPPORT SPACE</span><h2>Help is closer<br/>than you think.</h2><p>Keep every request, update, and conversation organized.</p></div></aside>
  </main>;
}
