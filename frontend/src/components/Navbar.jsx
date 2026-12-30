import { useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  MessageSquare,
  Plus,
  Menu,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  UserRound,
  Bell,
  Settings,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData, useLive, markNotification } from "../services/data";
import { useToast } from "../context/ToastContext";
import Theme from "./Theme";
import Brand from "./Brand";
export default function Navbar({ auth }) {
  const { user, logout } = useAuth(),
    navigate = useNavigate();
  const toast = useToast();
  const online = useLive(user?._id);
  const counts = useData(user ? "/community/notifications" : null).data;
  useEffect(() => {
    function close(e) {
      document.querySelectorAll("details.drop[open]").forEach((el) => {
        if (e.key === "Escape" || !el.contains(e.target) || e.target.closest("a, button")) {
          el.open = false;
          if (e.key === "Escape") el.querySelector("summary").focus();
        }
      });
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  const links = (
    <>
      <NavLink to="/">Home</NavLink>
      <NavLink to="/listings">Explore properties</NavLink>
      {user ? (
        <>
          <NavLink to={"/" + user.role} end>
            Dashboard
          </NavLink>
          {user.role === "owner" && (
            <Link className="btn addProperty" to="/owner/properties/add">
              <Plus aria-hidden="true" />
              Add property
            </Link>
          )}
        </>
      ) : (
        <>
          <NavLink to="/how-it-works">How it works</NavLink>
          <NavLink to="/owners">For owners</NavLink>
        </>
      )}
    </>
  );
  return (
    <header>
      <a href="#content" className="skip">
        Skip to content
      </a>
      <div className="containerX between top">
        <Brand />
        {!auth && <nav className="desktop">{links}</nav>}
        {user && !auth && (
          <Link className="link mobileDash" to={"/" + user.role}>
            Dashboard
          </Link>
        )}
        <div className="row">
          <Theme />
          {!auth &&
            (user ? (
              <>
                <Link
                  className="icon counter"
                  aria-label="Messages"
                  title={online ? "Messages · Connected" : "Messages · Reconnecting"}
                  to={"/" + user.role + "/messages"}
                >
                  <MessageSquare />
                  {counts?.messages > 0 && <sup>{counts.messages}</sup>}
                </Link>
                <details className="drop">
                  <summary className="icon counter" aria-label="Notifications">
                    <Bell />
                    {counts?.unread > 0 && <sup>{counts.unread}</sup>}
                  </summary>
                  <div className="pop notices">
                    {counts?.list.slice(0, 3).map((n) => (
                      <Link
                        key={n.id}
                        onClick={() => {
                          if (!n.read)
                            markNotification(n.id).catch(() =>
                              toast.error("Couldn’t mark notification as read."),
                            );
                        }}
                        to={"/" + user.role + n.path}
                      >
                        {n.read ? "" : "• "}
                        {n.text}
                      </Link>
                    ))}
                    <Link to={"/" + user.role + "/notifications"} className="link">
                      All notifications
                    </Link>
                  </div>
                </details>
                <details className="drop">
                  <summary className="row" aria-label="Account">
                    <b className="avatar">{user.name[0]}</b>
                    <ChevronDown />
                  </summary>
                  <div className="pop">
                    <Link to={"/" + user.role}>
                      <LayoutDashboard />
                      Dashboard
                    </Link>
                    <Link to={"/" + user.role + "/profile"}>
                      <UserRound />
                      My profile
                    </Link>
                    <Link to={"/" + user.role + "/settings"}>
                      <Settings />
                      Settings
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        navigate("/");
                      }}
                    >
                      <LogOut />
                      Sign out
                    </button>
                  </div>
                </details>
              </>
            ) : (
              <>
                <Link className="login" to="/login">
                  Log in
                </Link>
                <Link className="btn" to="/signup">
                  Sign up
                </Link>
              </>
            ))}
          {!auth && (
            <details className="drop compact">
              <summary aria-label="Navigation" className="icon">
                <Menu />
              </summary>
              <nav className="pop">
                {links}
                <Link to="/contact">Contact</Link>
                {!user && <Link to="/login">Log in</Link>}
              </nav>
            </details>
          )}
        </div>
      </div>
    </header>
  );
}
