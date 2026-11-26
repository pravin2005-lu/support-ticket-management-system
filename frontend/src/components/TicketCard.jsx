import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import StatusBadge from "./StatusBadge";

export default function TicketCard({ ticket, admin = false }) {
  return (
    <Link className="ticket-card" to={`/tickets/${ticket.id}`}>
      <div className="ticket-card-top">
        <span className="ticket-id">TKT-{String(ticket.id).padStart(4, "0")}</span>
        <StatusBadge value={ticket.status}/>
      </div>
      <h3>{ticket.title}</h3>
      <p>{ticket.description}</p>
      <div className="ticket-meta">
        <span>{ticket.category}</span>
        <span className={`priority priority-${ticket.priority.toLowerCase()}`}>{ticket.priority} priority</span>
        {admin && <span>By {ticket.requester_name}</span>}
      </div>
      <div className="ticket-card-bottom">
        <span><CalendarDays size={14}/> {new Date(ticket.created_at).toLocaleDateString()}</span>
        <span className="view-link">View details <ArrowUpRight size={15}/></span>
      </div>
    </Link>
  );
}
