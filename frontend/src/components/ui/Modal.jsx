import { IconButton } from "./Controls";
import { useRef, useLayoutEffect, useId } from "react";
import { X } from "lucide-react";
export default function Modal({ title, children, onClose, wide, drawer }) {
  const ref = useRef(null),
    id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className={drawer ? "drawer" : wide ? "wide" : ""}
      aria-labelledby={id}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="pad stack">
        <div className="between">
          <h2 id={id}>{title}</h2>
          <IconButton onClick={onClose} label="Close">
            <X />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}
