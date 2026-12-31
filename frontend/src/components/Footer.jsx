import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ownerLink } from "../services/data";
import Brand from "./Brand";

export default function Footer() {
  const { user } = useAuth();
  const groups = [
    ["Discover", ["Explore stays", "/listings"], ["Private rooms", "/listings?capacity=Single+Room"], ["Hostels", "/listings?type=Hostel"]],
    ["For Students", ["How it works", "/how-it-works"], ["Shared rooms", "/listings?capacity=Shared+Room"],
      ...(user?.role === "student" ? [["Saved stays", "/student/saved"], ["My bookings", "/student/bookings"]]
        : !user ? [["Student sign up", "/signup/student"]] : [])],
    ["For Property Owners", ["Owner guide", "/owners"],
      ...(user?.role !== "student" ? [["List your property", ownerLink(user)]] : []),
      ...(user?.role === "owner" ? [["My properties", "/owner/properties"]] : [])],
    ["Company", ["About us", "/about"], ["Contact us", "/contact"]],
    ["Support", ["Help centre", "/help"], ["FAQs", "/faq"]],
    ["Legal", ["Privacy policy", "/privacy"], ["Terms of use", "/terms"]],
  ];
  return (
    <footer>
      <div className="containerX">
        <nav className="foot" aria-label="Footer">
          {groups.map(([title, ...links]) => (
            <div key={title}>
              <b>{title}</b>
              {links.map(([label, to]) => <Link to={to} key={label}>{label}</Link>)}
            </div>
          ))}
        </nav>
        <div className="between wrap footEnd">
          <Brand />
          <small>© {new Date().getFullYear()} StayBuddy</small>
        </div>
      </div>
    </footer>
  );
}
