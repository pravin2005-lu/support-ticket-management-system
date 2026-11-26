import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Ticket, Clock3, CheckCircle2 } from "lucide-react";
import api from "../services/api";
import TicketCard from "../components/TicketCard";

export default function UserDashboard() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { api.get("/tickets/my?limit=50").then(r=>setTickets(r.data.tickets)).catch(e=>setError(e.response?.data?.message || "Could not load tickets.")); }, []);
  const open = tickets.filter(t=>t.status==="Open").length;
  const progress = tickets.filter(t=>t.status==="In Progress").length;
  const resolved = tickets.filter(t=>t.status==="Resolved" || t.status==="Closed").length;

  return <div className="page">
    <div className="page-heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h1>My dashboard</h1><p>Track your requests and get updates from the support team.</p></div><Link className="btn primary" to="/tickets/new"><Plus size={18}/> Create ticket</Link></div>
    {error && <div className="alert error">{error}</div>}
    <div className="stats-grid">
      <Stat icon={<Ticket/>} label="Total tickets" value={tickets.length}/>
      <Stat icon={<Clock3/>} label="Open" value={open}/>
      <Stat icon={<Clock3/>} label="In progress" value={progress}/>
      <Stat icon={<CheckCircle2/>} label="Resolved" value={resolved}/>
    </div>
    <div className="section-heading"><div><h2>Recent tickets</h2><p>Your latest support requests</p></div><Link to="/tickets" className="text-link">View all tickets →</Link></div>
    {tickets.length ? <div className="ticket-grid">{tickets.slice(0,4).map(t=><TicketCard key={t.id} ticket={t}/>)}</div> : <div className="empty-state"><Ticket size={30}/><h3>No tickets yet</h3><p>Create your first support ticket to get help from our team.</p><Link to="/tickets/new" className="btn primary">Create your first ticket</Link></div>}
  </div>;
}
function Stat({icon,label,value}) { return <div className="stat-card"><span className="stat-icon">{icon}</span><span>{label}</span><strong>{value}</strong></div>; }
