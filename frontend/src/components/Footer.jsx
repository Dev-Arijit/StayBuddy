import { Link } from "react-router-dom";
import { useState } from "react";
import { Globe, X, Camera, ArrowRight } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");

  const companyLinks = [
    { label: "About Us", to: "/" },
    { label: "Contact", to: "/" },
    { label: "Housing", to: "/listings" },
    { label: "Career", to: "/" },
  ];

  const legalLinks = [
    { label: "Terms", to: "/" },
    { label: "Privacy", to: "/" },
    { label: "Cookie Policy", to: "/" },
  ];

  const socialLinks = [
    { icon: Globe, label: "Website" },
    { icon: X, label: "Twitter" },
    { icon: Camera, label: "Instagram" },
  ];

  return (
    <footer className="lp-footer" style={{ background: "#0F0F1A", color: "#fff" }}>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* Brand Column */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-primary rounded-[10px] flex items-center justify-center">
                <span className="text-white text-sm font-extrabold">S</span>
              </div>
              <span className="text-lg font-bold tracking-tight text-white">StayBuddy</span>
            </Link>
            <p className="text-xs mt-4 leading-relaxed" style={{ color: "#9CA3AF" }}>
              The leading marketplace for student housing, helping
              students find their perfect home away from home.
            </p>
            <div className="flex items-center gap-2 mt-5">
              {socialLinks.map((s) => (
                <button
                  key={s.label}
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center transition-all hover:bg-white/10"
                  style={{ background: "#1F1F30", color: "#9CA3AF" }}
                  title={s.label}
                  aria-label={s.label}
                >
                  <s.icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#fff" }}>
              Company
            </h4>
            <ul className="space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm hover:text-white transition-colors" style={{ color: "#9CA3AF" }}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#fff" }}>
              Legal
            </h4>
            <ul className="space-y-2.5">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm hover:text-white transition-colors" style={{ color: "#9CA3AF" }}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#fff" }}>
              Newsletter
            </h4>
            <p className="text-xs mb-3" style={{ color: "#9CA3AF" }}>
              Get the latest student housing updates.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="email"
                placeholder="your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 text-sm px-3 py-2.5 rounded-[10px] outline-none transition-all focus:ring-2 focus:ring-primary/50"
                style={{ background: "#1F1F30", border: "1px solid #2D2D44", color: "#fff" }}
                id="footer-newsletter-input"
              />
              <button
                className="text-sm font-semibold px-4 py-2.5 rounded-[10px] transition-all hover:opacity-90 flex items-center gap-1"
                style={{ background: "#6D28D9", color: "#fff" }}
                id="footer-newsletter-btn"
              >
                Join
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Copyright Bar */}
      <div style={{ borderTop: "1px solid #1F1F30" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-xs" style={{ color: "#6B7280" }}>
            © {new Date().getFullYear()} StayBuddy. All Rights reserved.
          </p>
          <p className="text-xs" style={{ color: "#6B7280" }}>
            Your Perfect Stay Awaits.
          </p>
        </div>
      </div>

    </footer>
  );
}