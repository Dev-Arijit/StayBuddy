import { Link } from "react-router-dom";
import { useState } from "react";
import { Globe, X, Camera, ArrowRight } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");

  const companyLinks = [
    { label: "About Us", to: "/" },
    { label: "Contact", to: "/" },
    { label: "Room Directory", to: "/listings" },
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
    <footer className="lp-footer bg-felt text-white">

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* Brand Column */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-stamp rounded-sm flex items-center justify-center border border-stamp-deep">
                <span className="text-white text-sm font-extrabold font-mono">S</span>
              </div>
              <span className="text-lg font-bold tracking-tight text-white font-heading">StayBuddy</span>
            </Link>
            <p className="text-xs mt-4 leading-relaxed text-white/50">
              The leading marketplace for student housing, helping
              students find their perfect home away from home.
            </p>
            <div className="flex items-center gap-2 mt-5">
              {socialLinks.map((s) => (
                <button
                  key={s.label}
                  className="w-9 h-9 rounded-md flex items-center justify-center transition-all bg-white/[0.06] text-white/50 hover:bg-white/[0.12] hover:text-brass-light"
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
            <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] mb-4 text-brass-light">
              Company
            </h4>
            <ul className="space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-white/50 hover:text-brass-light transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] mb-4 text-brass-light">
              Legal
            </h4>
            <ul className="space-y-2.5">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-white/50 hover:text-brass-light transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] mb-4 text-brass-light">
              Newsletter
            </h4>
            <p className="text-xs mb-3 text-white/50">
              Get the latest student housing updates.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="email"
                placeholder="your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 text-sm px-3 py-2.5 rounded-md outline-none transition-all bg-white/[0.06] border border-white/10 text-white placeholder:text-white/30 focus:border-brass/50 focus:ring-1 focus:ring-brass/30"
                id="footer-newsletter-input"
              />
              <button
                className="text-sm font-semibold px-4 py-2.5 rounded-md transition-all bg-stamp hover:bg-stamp-deep text-white flex items-center gap-1"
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
      <div className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} StayBuddy. All Rights reserved.
          </p>
          <p className="text-xs text-white/30 font-mono tracking-wide">
            Your Perfect Stay Awaits.
          </p>
        </div>
      </div>

    </footer>
  );
}