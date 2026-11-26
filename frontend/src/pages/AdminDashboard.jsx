import { useEffect, useState } from "react";
import { Search, Ticket, Clock3, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../services/api";
import TicketCard from "../components/TicketCard";

export default function AdminDashboard() {
  const [tickets,setTickets]=useState([]); const [stats,setStats]=useState({total:0,open:0,in_progress:0,resolved:0,closed:0});
  const [status,setStatus]=useState(""); const [priority,setPriority]=useState(""); const [search,setSearch]=useState(""); const [error,setError]=useState("");
  useEffect(()=>{api.get("/admin/stats").then(r=>setStats(r.data.stats)).catch(()=>{});},[]);
  useEffect(()=>{const p=new URLSearchParams();if(status)p.set("status",status);if(priority)p.set("priority",priority);if(search)p.set("search",search);api.get(`/admin/tickets?${p}`).then(r=>setTickets(r.data.tickets)).catch(e=>setError(e.response?.data?.message||"Could not load tickets."));},[status,priority,search]);
  return <div className="page">
    <div className="page-heading"><div><span className="eyebrow">SUPPORT OPERATIONS</span><h1>Admin dashboard</h1><p>Review incoming requests and manage resolutions.</p></div></div>
    {error&&<div className="alert error">{error}</div>}
    <div className="stats-grid">
      <Stat icon={<Ticket/>} label="All tickets" value={stats.total}/>
      <Stat icon={<AlertCircle/>} label="Open" value={stats.open}/>
      <Stat icon={<Clock3/>} label="In progress" value={stats.in_progress}/>
      <Stat icon={<CheckCircle2/>} label="Resolved" value={stats.resolved}/>
    </div>
    <div className="section-heading"><div><h2>All support tickets</h2><p>Filter, review, and update customer requests.</p></div></div>
    <div className="filter-bar"><div className="search-box"><Search size={17}/><input placeholder="Search title or requester..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select className="filter-select" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option></select><select className="filter-select" value={priority} onChange={e=>setPriority(e.target.value)}><option value="">All priorities</option><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></div>
    {tickets.length?<div className="ticket-grid">{tickets.map(t=><TicketCard key={t.id} ticket={t} admin/>)}</div>:<div className="empty-state"><h3>No tickets found</h3><p>There are no tickets matching the selected filters.</p></div>}
  </div>;
}
function Stat({icon,label,value}){return <div className="stat-card"><span className="stat-icon">{icon}</span><span>{label}</span><strong>{value}</strong></div>;}
