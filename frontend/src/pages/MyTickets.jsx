import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import api from "../services/api";
import TicketCard from "../components/TicketCard";

export default function MyTickets() {
  const [tickets,setTickets]=useState([]);
  const [search,setSearch]=useState("");
  const [status,setStatus]=useState("");
  const [error,setError]=useState("");
  useEffect(()=>{ const params=new URLSearchParams(); if(search)params.set("search",search);if(status)params.set("status",status);api.get(`/tickets/my?${params}`).then(r=>setTickets(r.data.tickets)).catch(e=>setError(e.response?.data?.message||"Could not load tickets.")); },[search,status]);
  return <div className="page">
    <div className="page-heading"><div><span className="eyebrow">REQUEST HISTORY</span><h1>My tickets</h1><p>All support requests submitted by you.</p></div><Link to="/tickets/new" className="btn primary"><Plus size={18}/> New ticket</Link></div>
    <div className="filter-bar"><div className="search-box"><Search size={17}/><input placeholder="Search tickets..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select className="filter-select" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option></select></div>
    {error&&<div className="alert error">{error}</div>}
    {tickets.length?<div className="ticket-grid">{tickets.map(t=><TicketCard key={t.id} ticket={t}/>)}</div>:<div className="empty-state"><h3>No matching tickets</h3><p>Try changing your filters or create a new request.</p></div>}
  </div>;
}
