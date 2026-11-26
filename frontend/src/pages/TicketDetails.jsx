import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Send, Trash2, Pencil } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function TicketDetails() {
  const { id }=useParams(); const {user}=useAuth(); const navigate=useNavigate();
  const [data,setData]=useState(null); const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState(""); const [priority,setPriority]=useState("");
  async function load(){try{const r=await api.get(`/tickets/${id}`);setData(r.data);setStatus(r.data.ticket.status);setPriority(r.data.ticket.priority);}catch(e){setError(e.response?.data?.message||"Could not load ticket.");}}
  useEffect(()=>{load();},[id]);
  async function comment(e){e.preventDefault();if(!message.trim())return;setBusy(true);try{await api.post(`/comments/${id}`,{message});setMessage("");await load();}catch(e){setError(e.response?.data?.message||"Could not add comment.");}finally{setBusy(false);}}
  async function updateAdmin(){setBusy(true);setError("");try{await api.patch(`/admin/tickets/${id}`,{status,priority});await load();}catch(e){setError(e.response?.data?.message||"Update failed.");}finally{setBusy(false);}}
  async function deleteTicket(){if(!window.confirm("Delete this open ticket?"))return;try{await api.delete(`/tickets/${id}`);navigate("/tickets");}catch(e){setError(e.response?.data?.message||"Delete failed.");}}
  if(!data&&!error)return <div className="loading">Loading ticket...</div>;
  if(!data)return <div className="page"><div className="alert error">{error}</div><Link to="/dashboard">Return to dashboard</Link></div>;
  const t=data.ticket; const isAdmin=user.role==="admin"; const canEdit=!isAdmin&&t.status==="Open";
  return <div className="page narrow-page">
    <Link to={isAdmin?"/admin":"/tickets"} className="back-link"><ArrowLeft size={16}/> Back to tickets</Link>
    {error&&<div className="alert error">{error}</div>}
    <section className="panel detail-panel">
      <div className="detail-top"><span className="ticket-id">TKT-{String(t.id).padStart(4,"0")}</span><StatusBadge value={t.status}/></div>
      <h1>{t.title}</h1><p className="detail-description">{t.description}</p>
      <div className="detail-meta"><span><b>Category</b>{t.category}</span><span><b>Priority</b>{t.priority}</span><span><b>Created</b>{new Date(t.created_at).toLocaleString()}</span>{isAdmin&&<span><b>Requester</b>{t.requester_name} ({t.requester_email})</span>}</div>
      {isAdmin?<div className="admin-update"><h3>Manage ticket</h3><div className="two-fields"><div><label>Status</label><select className="text-input" value={status} onChange={e=>setStatus(e.target.value)}><option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option></select></div><div><label>Priority</label><select className="text-input" value={priority} onChange={e=>setPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></div></div><button className="btn primary" disabled={busy} onClick={updateAdmin}>Save changes</button></div>:canEdit?<div className="detail-actions"><span className="muted">Only open tickets can be edited or deleted.</span><button className="btn danger-outline" onClick={deleteTicket}><Trash2 size={16}/> Delete ticket</button></div>:null}
    </section>
    <section className="panel conversation-panel"><div className="section-heading"><div><h2>Conversation</h2><p>Messages from you and the support team</p></div></div>
      <div className="comments">{data.comments.length?data.comments.map(c=><article key={c.id} className={`comment ${c.author_role==="admin"?"admin-comment":""}`}><div className="comment-head"><strong>{c.author_name}</strong><span>{c.author_role==="admin"?"Support team":"Customer"} · {new Date(c.created_at).toLocaleString()}</span></div><p>{c.message}</p></article>):<p className="muted">No comments yet. Start the conversation below.</p>}</div>
      <form className="comment-form" onSubmit={comment}><textarea className="text-input textarea" rows="3" maxLength="2000" required placeholder="Write a reply..." value={message} onChange={e=>setMessage(e.target.value)}></textarea><button className="btn primary" disabled={busy}><Send size={16}/> Send reply</button></form>
    </section>
    <section className="panel activity-panel"><h3>Activity history</h3>{data.activity.length?data.activity.map(a=><div className="activity-row" key={a.id}><span className="activity-dot"></span><div><strong>{a.event_type.replaceAll("_"," ")}</strong><p>{a.description}</p><small>{a.actor_name||"System"} · {new Date(a.created_at).toLocaleString()}</small></div></div>):<p className="muted">No activity recorded yet.</p>}</section>
  </div>;
}
