import { IconButton } from "../components/ui/Controls";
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
      <div className="toasts">
        {items.map((t) => (
          <div className="panel row" role={t.error ? "alert" : "status"} key={t.id}>
            {t.error ? <TriangleAlert className="danger" /> : <CircleCheck className="ok" />}
            {t.text}
            <IconButton label="Dismiss" onClick={() => dismiss(t.id)}>
              <X />
            </IconButton>
          </div>
        ))}
      </div>
    </Context.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(Context);
