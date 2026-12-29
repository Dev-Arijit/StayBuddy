import { Link, useLocation } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import ProfileDropdown from "./ProfileDropdown";
import { Bell, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/listings", label: "Room Directory" },
    ...(user ? [{ to: "/dashboard", label: "Dashboard" }] : []),
  ];

  return (
    <nav className="sticky top-0 z-50 bg-felt border-b border-felt-soft">
      <div className="max-w-7xl mx-auto px-5 lg:px-6 py-2.5">
        <div className="flex justify-between items-center">

          {/* Brand */}
          <Link to="/" className="text-xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="w-8 h-8 bg-stamp rounded-sm flex items-center justify-center border border-stamp-deep">
              <span className="text-white text-sm font-extrabold font-mono">S</span>
            </div>
            <span className="text-white font-heading">Stay<span className="text-brass-light">Buddy</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition-colors relative px-3.5 py-2 rounded-md ${
                  isActive(link.to)
                    ? "text-brass-light bg-white/[0.08]"
                    : "text-white/70 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                {link.label}
                {isActive(link.to) && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -bottom-[11px] left-3 right-3 h-[2px] bg-brass rounded-full"
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-3">
            {!user && (
              <>
                <Link to="/login" className="text-sm text-white/70 hover:text-white transition-colors font-medium px-3 py-2">
                  Sign In
                </Link>
                <Link to="/register" className="text-sm bg-stamp hover:bg-stamp-deep text-white font-semibold px-4 py-2 rounded-md transition-colors">
                  List Your Room
                </Link>
              </>
            )}

            {user && (
              <div className="flex items-center gap-2">
                <button
                  className="w-9 h-9 rounded-md flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.08] transition-colors relative"
                  aria-label="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-stamp rounded-full border-2 border-felt" />
                </button>
                <ProfileDropdown />
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-white/70 hover:text-white transition-colors w-9 h-9 flex items-center justify-center rounded-md hover:bg-white/[0.08]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-t border-felt-soft"
          >
            <div className="px-5 py-4 space-y-1 bg-felt">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`block text-sm py-2.5 px-3.5 rounded-md font-medium transition-colors ${
                    isActive(link.to)
                      ? "bg-white/[0.08] text-brass-light"
                      : "text-white/70 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="flex gap-3 pt-3 border-t border-felt-soft mt-3">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary text-sm flex-1 text-center !text-white/70 !border-white/20 hover:!text-white">Sign In</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary text-sm flex-1 text-center">List Your Room</Link>
                </div>
              )}
              {user && (
                <div className="pt-3 border-t border-felt-soft mt-3">
                  <ProfileDropdown />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}