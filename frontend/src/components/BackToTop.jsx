import { useState, useEffect, useCallback } from "react";
import { ArrowUp } from "lucide-react";
import { useLocation } from "react-router-dom";

/**
 * BackToTop — A subtle floating button that appears after scrolling
 * past a threshold. Smoothly scrolls back to the top when clicked.
 *
 * Only renders on non-dashboard pages (dashboard has its own layout).
 * Respects prefers-reduced-motion by using "instant" behavior.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const { pathname } = useLocation();

  // Don't show on dashboard or auth pages
  const isDashboard = pathname.startsWith("/dashboard");
  const isAuth = pathname === "/login" || pathname === "/register";

  const handleScroll = useCallback(() => {
    setVisible(window.scrollY > 400);
  }, []);

  useEffect(() => {
    if (isDashboard || isAuth) {
      setVisible(false);
      return;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Check initial position
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [isDashboard, isAuth, handleScroll]);

  if (isDashboard || isAuth || !visible) return null;

  const prefersReducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion ? "instant" : "smooth",
    });
  };

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-6 left-6 z-40 w-10 h-10 rounded-full bg-felt text-brass-light shadow-lg hover:bg-felt-soft hover:shadow-xl transition-all duration-200 flex items-center justify-center group border border-brass/30"
      aria-label="Back to top"
      title="Back to top"
      style={{
        animation: "fadeIn 0.3s ease-out",
      }}
    >
      <ArrowUp className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
    </button>
  );
}
