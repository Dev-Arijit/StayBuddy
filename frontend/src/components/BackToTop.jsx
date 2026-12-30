import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
export default function BackToTop() {
  const [show, set] = useState(false);
  useEffect(() => {
    const scroll = () => set(window.scrollY > 600);
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    show && (
      <button className="icon up" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}>
        <ArrowUp />
      </button>
    )
  );
}
