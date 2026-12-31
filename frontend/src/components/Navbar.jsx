import Avatar from "./Avatar";
import AIChatbot from "./AIChatbot";
import BackToTop from "./BackToTop";
import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  MessageSquare, Menu, ChevronDown, LogOut, LayoutDashboard,
  UserRound, Bell, Settings,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData, markNotification } from "../services/data";
import { useToast } from "../context/ToastContext";
import { AddPropertyLink } from "./ui/Controls";
import Dropdown from "./ui/Dropdown";
import Modal from "./ui/Modal";
import Theme from "./Theme";
import Brand from "./Brand";

function Badge({ count }) {
  return count > 0 ? <sup aria-hidden="true">{count > 99 ? "99+" : count}</sup> : null;
}

function AccountActions({ user, base, online }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, error, retry } = useData("/community/notifications");
  const { messages = 0, unread = 0, list = [] } = data || {};
  return (
    <>
      <NavLink
        className="icon counter"
        aria-label={"Messages, " + messages + " unread"}
        title={online ? "Messages · Connected" : "Messages · Reconnecting"}
        to={base + "/messages"}
      >
        <MessageSquare />
        <Badge count={messages} />
      </NavLink>
      <Dropdown
        button="icon counter"
        label={"Notifications, " + unread + " unread"}
        trigger={<><Bell /><Badge count={unread} /></>}
        panel="notices"
      >
        {error ? <button onClick={retry}>Couldn’t load notifications. Retry</button>
          : !data ? <p role="status">Loading notifications…</p>
          : !list.length && <p>No notifications yet</p>}
        {list.slice(0, 3).map((n) => (
          <Link key={n.id} to={base + n.path} onClick={() => {
            if (!n.read) markNotification(n.id).catch(() =>
              toast.error("Couldn’t mark notification as read."),
            );
          }}>
            {n.read ? "" : "• "}{n.text}
          </Link>
        ))}
        <Link to={base + "/notifications"} className="link">All notifications</Link>
      </Dropdown>
      <Theme />
      <Dropdown
        label={"Account, " + user.name}
        button="row accountToggle"
        trigger={<><Avatar person={user} /><ChevronDown /></>}
      >
        <div className="row accountIdentity"><Avatar person={user} /><strong>{user.name}</strong></div>
        <Link to={base}><LayoutDashboard />Dashboard</Link>
        <Link to={base + "/profile"}><UserRound />My profile</Link>
        <Link to={base + "/settings"}><Settings />Settings</Link>
        <button onClick={() => { logout(); navigate("/"); }}><LogOut />Sign out</button>
      </Dropdown>
    </>
  );
}

export default function Navbar({ showAssistant }) {
  const { user, online } = useAuth();
  const { pathname } = useLocation();
  const [assistant, setAssistant] = useState(false);
  const [open, setOpen] = useState(false);

  const base = "/" + user?.role;
  const owner = user?.role === "owner";
  const links = (
    <>
      <NavLink to="/">Home</NavLink>
      {!owner && <NavLink className={pathname === "/properties" || pathname.startsWith("/property/") ? "active" : undefined} to="/listings">Explore</NavLink>}
      {user ? (
        <>
          <NavLink to={base} end>Dashboard</NavLink>
          {owner && <AddPropertyLink />}
        </>
      ) : (
        <>
          <NavLink to="/how-it-works">How It Works</NavLink>
          <NavLink to="/owners">For Owners</NavLink>
        </>
      )}
    </>
  );
  return (
    <>
      <header>
        <a href="#content" className="skip">Skip to content</a>
        <div className="containerX between top">
          <Brand />
          <nav aria-label="Primary" className="desktop">{links}</nav>
          {user && <NavLink aria-label="Dashboard" title="Dashboard" className="mobileDash" to={base} end>
            <LayoutDashboard /><span>Dashboard</span>
          </NavLink>}
          <div className="row">
            {user ? <AccountActions key={user._id} user={user} base={base} online={online} /> : (
              <>
                <Theme />
                <Link className="login" to="/login">Login</Link>
                <Link className="btn" to="/signup">Sign Up</Link>
              </>
            )}
            <button className="icon compact" aria-label="Open navigation" aria-expanded={open}
              onClick={() => setOpen(true)}><Menu /></button>
          </div>
        </div>
        {open && <Modal drawer title="Navigation" onClose={() => setOpen(false)}>
          <nav aria-label="Primary" className="sideNav" onClick={(e) => {
            if (e.target.closest("a")) setOpen(false);
          }}>
            {links}
            {owner && <NavLink to="/listings">Explore properties</NavLink>}
            <Link to="/contact">Contact</Link>
            {showAssistant && <button onClick={() => { setOpen(false); setAssistant(true); }}>
              Open StayBuddy AI
            </button>}
            <BackToTop inMenu onNavigate={() => setOpen(false)} />
            {!user && <Link to="/login">Login</Link>}
          </nav>
        </Modal>}
      </header>
      <BackToTop />
      {showAssistant && <AIChatbot key={user?._id} open={assistant} show={setAssistant} />}
    </>
  );
}
