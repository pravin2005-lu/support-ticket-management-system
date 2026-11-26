import { Link, useNavigate } from "react-router-dom";
import { LifeBuoy, LogOut, PlusCircle, LayoutDashboard } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="topbar">
      <Link to={user.role === "admin" ? "/admin" : "/dashboard"} className="brand">
        <span className="brand-icon"><LifeBuoy size={21} /></span>
        <span>HelpDesk<span className="brand-dot">.</span></span>
      </Link>
      <nav className="nav-links">
        {user.role === "admin" ? <Link to="/admin"><LayoutDashboard size={17}/> Admin dashboard</Link> :
          <><Link to="/dashboard"><LayoutDashboard size={17}/> Dashboard</Link><Link to="/tickets/new"><PlusCircle size={17}/> New ticket</Link></>}
      </nav>
      <div className="profile">
        <div className="avatar">{user.name?.charAt(0).toUpperCase()}</div>
        <div className="profile-info"><strong>{user.name}</strong><small>{user.role}</small></div>
        <button className="icon-button" title="Log out" onClick={handleLogout}><LogOut size={18}/></button>
      </div>
    </header>
  );
}
