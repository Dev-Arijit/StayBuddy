import { createContext, useContext, useState } from "react";
import { CircleCheck, TriangleAlert, X } from "lucide-react";
const Context = createContext();
export function ToastProvider({ children }) {
  const [items, set] = useState([]);
  function dismiss(id) {
    set((prev) => prev.filter((t) => t.id !== id));
  }
  function show(text, error = false) {
    const id = crypto.randomUUID();
    set((prev) => [...prev, { id, text, error }]);
    setTimeout(() => dismiss(id), 4400);
  }
  return (
    <Context.Provider value={{ success: (text) => show(text), error: (text) => show(text, true) }}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map((t) => (
          <div className="panel row" key={t.id}>
            {t.error ? <TriangleAlert className="danger" /> : <CircleCheck className="ok" />}
            {t.text}
            <button aria-label="Dismiss" onClick={() => dismiss(t.id)}>
              <X />
            </button>
          </div>
        ))}
      </div>
    </Context.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(Context);
