import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../services/api";

export default function CreateTicket() {
  const navigate = useNavigate();
  const [form,setForm] = useState({title:"",description:"",category:"Technical",priority:"Medium"});
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { const r=await api.post("/tickets",form); navigate(`/tickets/${r.data.ticket.id}`); }
    catch(err) { setError(err.response?.data?.message || "Could not create ticket."); }
    finally { setBusy(false); }
  }
  return <div className="page narrow-page">
    <Link to="/dashboard" className="back-link"><ArrowLeft size={16}/> Back to dashboard</Link>
    <div className="page-heading"><div><span className="eyebrow">NEW REQUEST</span><h1>Create a ticket</h1><p>Describe the issue and our support team will take a look.</p></div></div>
    {error && <div className="alert error">{error}</div>}
    <form className="panel form ticket-form" onSubmit={submit}>
      <label>Ticket title</label><input className="text-input" required minLength="4" maxLength="120" placeholder="e.g. Unable to access my account" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
      <label>Description</label><textarea className="text-input textarea" required minLength="10" maxLength="3000" rows="6" placeholder="Explain what happened, what you expected, and any steps you already tried..." value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
      <div className="two-fields"><div><label>Category</label><select className="text-input" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Technical</option><option>Billing</option><option>Account</option><option>General</option></select></div><div><label>Priority</label><select className="text-input" value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></div></div>
      <div className="form-actions"><Link to="/dashboard" className="btn secondary">Cancel</Link><button className="btn primary" disabled={busy}>{busy?"Submitting...":"Submit ticket"}</button></div>
    </form>
  </div>;
}
