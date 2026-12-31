import { useEffect, useRef } from "react";

export default function Dropdown({ label, trigger, children, panel = "", button = "icon" }) {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    function close(event) {
      if (!el.open) return;
      if (event.type === "keydown") {
        if (event.key !== "Escape") return;
        el.querySelector("summary").focus();
      } else if (el.contains(event.target)) return;
      el.open = false;
    }
    document.addEventListener("click", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <details ref={root} className="drop">
      <summary className={button} aria-label={label} title={label}>{trigger}</summary>
      <div className={"pop " + panel} onClick={(e) => {
        if (e.target.closest("a, button")) {
          root.current.open = false;
          root.current.querySelector("summary").focus();
        }
      }}>
        {children}
      </div>
    </details>
  );
}
