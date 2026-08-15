import { Link, useLocation } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import ProfileDropdown from "./ProfileDropdown";
import { Search, Bell, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: "/", label: "Discover" },
    { to: "/listings", label: "Listings" },
    ...(user ? [{ to: "/dashboard", label: "Dashboard" }] : []),
  ];

  return (
    <nav className="glass-nav sticky top-0 z-50 border-b border-border">
      <div className="max-w-7xl mx-auto px-5 lg:px-6 py-2.5">
        <div className="flex justify-between items-center">

          {/* Brand */}
          <Link to="/" className="text-xl font-bold tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-[10px] flex items-center justify-center">
              <span className="text-white text-sm font-extrabold">S</span>
            </div>
            <span className="text-text-primary">Stay<span className="text-primary">Buddy</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition-colors relative pb-1 ${
                  isActive(link.to)
                    ? "text-primary"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {link.label}
                {isActive(link.to) && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -bottom-[13px] left-0 right-0 h-[2px] bg-primary rounded-full"
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-3">
            {!user && (
              <>
                <Link to="/login" className="text-sm text-text-secondary hover:text-text-primary transition-colors font-medium px-3 py-2">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Get Started
                </Link>
              </>
            )}

            {user && (
              <div className="flex items-center gap-2">
                <button
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-bright transition-colors relative"
                  aria-label="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border-2 border-white" />
                </button>
                <ProfileDropdown />
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-text-secondary hover:text-text-primary transition-colors w-9 h-9 flex items-center justify-center rounded-[10px] hover:bg-surface-bright"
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
            className="md:hidden overflow-hidden border-t border-border"
          >
            <div className="px-6 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`block text-sm py-2.5 px-3 rounded-[10px] font-medium transition-colors ${
                    isActive(link.to)
                      ? "bg-primary/10 text-primary"
                      : "text-text-secondary hover:bg-surface-bright hover:text-text-primary"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="flex gap-3 pt-3 border-t border-border mt-3">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary text-sm flex-1 text-center">Login</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary text-sm flex-1 text-center">Get Started</Link>
                </div>
              )}
              {user && (
                <div className="pt-3 border-t border-border mt-3">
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