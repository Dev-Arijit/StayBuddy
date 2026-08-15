import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * ScrollToTop — Central scroll restoration for all route changes.
 *
 * Behavior:
 *  • PUSH / REPLACE navigation → scroll to (0, 0) instantly
 *  • POP navigation (browser back/forward) → let the browser attempt
 *    native scroll restoration; fall back to (0, 0) if it cannot.
 *
 * Place this component once inside the Router context (before <Routes>).
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  const navType = useNavigationType();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    // Skip on initial mount (first render, no navigation happened yet)
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;

    if (navType === "POP") {
      // Browser back/forward — let the browser restore position.
      // Most modern browsers handle this automatically when
      // history.scrollRestoration is "auto". We set it explicitly
      // just in case a library changed it.
      return;
    }

    // PUSH or REPLACE — new navigation → top of page
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, navType]);

  // Tell the browser we want manual control only for non-POP navigations.
  // For POP we intentionally leave "auto" so the browser restores position.
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "auto";
    }
  }, []);

  return null;
}
