import { Link } from "react-router-dom";
import { LayoutDashboard, Ticket, PlusCircle, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();
  return (
    <aside className="sidebar">
      <p className="sidebar-label">WORKSPACE</p>
      {user?.role === "admin" ? <>
        <Link to="/admin"><LayoutDashboard size={18}/> Overview</Link>
        <Link to="/admin"><ShieldCheck size={18}/> Manage tickets</Link>
      </> : <>
        <Link to="/dashboard"><LayoutDashboard size={18}/> Overview</Link>
        <Link to="/tickets"><Ticket size={18}/> My tickets</Link>
        <Link to="/tickets/new"><PlusCircle size={18}/> Create ticket</Link>
      </>}
      <div className="sidebar-note"><LifeBuoyFallback/><strong>Need assistance?</strong><span>Raise a ticket and our team will help you.</span></div>
    </aside>
  );
}

function LifeBuoyFallback() {
  return <span className="sidebar-note-icon">?</span>;
}
