import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserDashboard from "./pages/UserDashboard";
import CreateTicket from "./pages/CreateTicket";
import MyTickets from "./pages/MyTickets";
import TicketDetails from "./pages/TicketDetails";
import AdminDashboard from "./pages/AdminDashboard";

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading HelpDesk...</div>;
  return <Navigate to={user ? (user.role === "admin" ? "/admin" : "/dashboard") : "/login"} replace />;
}

function Layout({ children }) {
  return <><Navbar/>{children}<footer className="footer">HelpDesk Support Portal <span>·</span> Built for better customer support</footer></>;
}

function AppRoutes() {
  return <BrowserRouter><Routes>
    <Route path="/" element={<HomeRedirect/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route element={<ProtectedRoute roles={["user"]}/>}>
      <Route path="/dashboard" element={<Layout><UserDashboard/></Layout>}/>
      <Route path="/tickets" element={<Layout><MyTickets/></Layout>}/>
      <Route path="/tickets/new" element={<Layout><CreateTicket/></Layout>}/>
    </Route>
    <Route element={<ProtectedRoute/>}>
      <Route path="/tickets/:id" element={<Layout><TicketDetails/></Layout>}/>
    </Route>
    <Route element={<ProtectedRoute roles={["admin"]}/>}>
      <Route path="/admin" element={<Layout><AdminDashboard/></Layout>}/>
    </Route>
    <Route path="*" element={<HomeRedirect/>}/>
  </Routes></BrowserRouter>;
}

export default function App() {
  return <AuthProvider><AppRoutes/></AuthProvider>;
}
