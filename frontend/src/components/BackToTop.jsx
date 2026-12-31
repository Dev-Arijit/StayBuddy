import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
export default function BackToTop({ inMenu, onNavigate }) {
  const [show, set] = useState(() => window.scrollY > 600);
  useEffect(() => {
    const scroll = () => set(window.scrollY > 600);
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    show && (
      <button className={inMenu ? undefined : "icon up"} aria-label="Back to top" onClick={() => {
        onNavigate?.();
        window.scrollTo({ top: 0 });
      }}>
        <ArrowUp />{inMenu && "Back to top"}
      </button>
    )
  );
}
