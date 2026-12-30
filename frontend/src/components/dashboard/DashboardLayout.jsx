import { useState } from "react";
import { MessageSquare, PanelLeft, CalendarCheck } from "lucide-react";
import { useData } from "../../services/data";
import { createElement } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Heart,
  UserRound,
  Settings,
  LogOut,
  Bell,
  Plus,
  ChartColumn,
  Building2,
  CircleHelp,
  Compass,
  Menu,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
export default function DashboardLayout({ owner, children }) {
  const { logout, user } = useAuth(),
    { pathname } = useLocation(),
    navigate = useNavigate();
  const base = "/" + user.role;
  const [mini, setMini] = useState(() => localStorage.getItem("sidebar") === "mini");
  const counts = useData("/community/notifications").data;
  const links = [
    ["", "Dashboard", LayoutDashboard],
    ...(owner
      ? [
          ["/properties", "My properties", Building2],
          ["/properties/add", "Add property", Plus],
        ]
      : [["/saved", "Saved properties", Heart]]),
    ["/bookings", owner ? "Booking requests" : "My bookings", CalendarDays],
    ...(owner
      ? [
          ["/confirmed", "Confirmed bookings", CalendarCheck],
          ["/analytics", "Listing Performance & Availability", ChartColumn],
        ]
      : []),
    ["/messages", "Messages", MessageSquare],
    ["/notifications", "Notifications", Bell],
    ["/profile", "My profile", UserRound],
    ["/settings", "Settings", Settings],
  ];
  const nav = (
    <nav className="sideNav">
      <button
        className="collapseSide"
        title="Toggle sidebar"
        onClick={() => {
          localStorage.setItem("sidebar", mini ? "full" : "mini");
          setMini(!mini);
        }}
      >
        <PanelLeft /> Sidebar
      </button>
      <small>{owner ? "Owner portal" : "Student portal"}</small>
      <Link title="Explore properties" to="/listings">
        <Compass />
        Explore properties
      </Link>
      {links.map(([path, title, Icon]) => (
        <NavLink
          aria-label={title}
          title={title}
          key={path}
          end={path === "" || path === "/properties"}
          to={base + path}
        >
          {createElement(Icon)}
          {title}
          {!!counts?.messages && path === "/messages" && <b>{counts.messages}</b>}
          {!!(counts?.pending || counts?.cancellations) && path === "/bookings" && (
            <b>{counts.pending + counts.cancellations}</b>
          )}
        </NavLink>
      ))}
      <hr />
      <Link title="Help" to="/help">
        <CircleHelp />
        Help & support
      </Link>
      <button
        title="Sign out"
        onClick={() => {
          logout();
          navigate("/");
        }}
      >
        <LogOut />
        Sign out
      </button>
    </nav>
  );
  return (
    <div className={"portal " + (mini ? "mini " : "") + (owner ? "management" : "")}>
      <aside>{nav}</aside>
      <details className="compact" key={pathname}>
        <summary className="row">
          <Menu />
          Dashboard menu
        </summary>
        {nav}
      </details>
      <div className="workspace">{children}</div>
    </div>
  );
}
