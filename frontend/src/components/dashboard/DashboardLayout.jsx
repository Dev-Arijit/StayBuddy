import "./Dashboard.css";
import Modal from "../ui/Modal";
import { useState } from "react";
import { MessageSquare, PanelLeftClose, PanelLeftOpen, CalendarCheck } from "lucide-react";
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
  const [drawer, setDrawer] = useState(false);
  const counts = useData("/community/notifications").data;
  const links = [
    ["", "Dashboard", LayoutDashboard],
    ["/listings", "Explore properties", Compass],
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
  const badges = {
    "/messages": counts?.messages,
    "/notifications": counts?.unread,
    "/bookings": (counts?.pending || 0) + (counts?.cancellations || 0),
  };
  const title = owner ? "Owner portal" : "Student portal";
  const toggleLabel = mini ? "Expand sidebar" : "Collapse sidebar";
  function navigation(mobile = false) {
    return (
      <nav className="sideNav" aria-label={title} onClick={(e) => {
        if (mobile && e.target.closest("a")) setDrawer(false);
      }}>
        {!mobile && (
          <div className="between sideHeading">
            <small>{title}</small>
            <button className="icon" aria-label={toggleLabel} title={toggleLabel}
              aria-expanded={!mini} onClick={() => {
                localStorage.setItem("sidebar", mini ? "full" : "mini");
                setMini(!mini);
              }}>
              {mini ? <PanelLeftOpen /> : <PanelLeftClose />}
            </button>
          </div>
        )}
        {links.map(([path, label, Icon]) => {
          const count = badges[path];
          const hint = count > 0 ? label + " (" + count + ")" : label;
          return (
            <div key={path} className={["/messages", "/profile"].includes(path) ? "sideGroup" : ""}>
              <NavLink
                aria-label={hint}
                title={hint}
                end={path === "" || path === "/properties"}
                to={path === "/listings" ? path : base + path}
              >
                {createElement(Icon)}
                <span>{label}</span>
                {count > 0 && <b>{count > 99 ? "99+" : count}</b>}
              </NavLink>
            </div>
          );
        })}
        <Link title="Help & support" aria-label="Help & support" to="/help">
          <CircleHelp /><span>Help & support</span>
        </Link>
        <button title="Sign out" aria-label="Sign out" onClick={() => {
          logout();
          navigate("/");
        }}>
          <LogOut /><span>Sign out</span>
        </button>
      </nav>
    );
  }
  return (
    <div className={"portal " + (mini ? "mini " : "") + (owner ? "management" : "")}>
      <aside>{navigation()}</aside>
      <button className="compact dashboardMenu" aria-haspopup="dialog" aria-expanded={drawer} onClick={() => setDrawer(true)}>
        <Menu /> Dashboard menu
      </button>
      {drawer && <Modal key={pathname} drawer title={title} onClose={() => setDrawer(false)}>
        {navigation(true)}
      </Modal>}
      <div className="workspace">{children}</div>
    </div>
  );
}
