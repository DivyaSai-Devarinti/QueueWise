import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Activity, CalendarDays, ChevronDown, CircleHelp, ClipboardList, LayoutDashboard, LogOut, Menu, Settings, Shield, Sparkles, Stethoscope, UserRound, Users, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const navigation = {
  customer: [{ to: "/app", label: "Overview", icon: LayoutDashboard }, { to: "/app/book", label: "Book appointment", icon: CalendarDays }, { to: "/app/appointments", label: "My appointments", icon: ClipboardList }, { to: "/app/track", label: "Track my queue", icon: Activity }, { to: "/app/profile", label: "My profile", icon: UserRound }],
  staff: [{ to: "/app", label: "Overview", icon: LayoutDashboard }, { to: "/app/queue", label: "Live queue", icon: Activity }, { to: "/app/appointments", label: "Appointments", icon: ClipboardList }, { to: "/app/profile", label: "My profile", icon: UserRound }],
  admin: [{ to: "/app", label: "Overview", icon: LayoutDashboard }, { to: "/app/appointments", label: "Appointments", icon: ClipboardList }, { to: "/app/services", label: "Services", icon: Stethoscope }, { to: "/app/users", label: "Team & customers", icon: Users }, { to: "/app/profile", label: "My profile", icon: UserRound }]
};
const roleNames = { customer: "Customer space", staff: "Staff workspace", admin: "Admin console" };

export default function AppShell() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = navigation[user?.role] || navigation.customer;
  const logout = () => { signOut(); navigate("/"); };
  return <div className="app-shell">
    {open && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand-lockup"><div className="brand-mark"><Activity size={19} strokeWidth={2.8} /></div><span>queuewise<span className="brand-dot">.</span></span><button className="icon-button mobile-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={19}/></button></div>
      <div className="workspace-chip"><div className="workspace-symbol"><Shield size={15}/></div><div><strong>{roleNames[user?.role]}</strong><span>QueueWise Health</span></div><ChevronDown size={15} className="muted-icon"/></div>
      <p className="nav-caption">WORKSPACE</p>
      <nav className="side-nav">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === "/app"} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18}/><span>{label}</span>{label === "Live queue" && <i className="live-dot"/>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><div><strong>Need a hand?</strong><span>Our team is here to help.</span></div><button aria-label="Help"><ChevronDown size={15}/></button></div><button className="nav-link signout-link" onClick={logout}><LogOut size={18}/><span>Sign out</span></button><div className="profile-mini"><div className="avatar">{user?.name?.slice(0,1).toUpperCase()}</div><div className="profile-copy"><strong>{user?.name}</strong><span>{user?.role?.toUpperCase()}</span></div><Settings size={17} className="muted-icon"/></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><button className="icon-button mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{links.find((item) => item.to === location.pathname)?.label || "Overview"}</strong></div><div className="topbar-right"><span className="today-pill"><span className="tiny-live"/> All systems operational</span><div className="topbar-avatar">{user?.name?.slice(0,1).toUpperCase()}</div></div></header><div className="content-wrap"><Outlet/></div><footer className="app-footer"><span>© {new Date().getFullYear()} QueueWise</span><span>Thoughtful care starts with a better queue. <Sparkles size={13}/></span></footer></main>
  </div>;
}
