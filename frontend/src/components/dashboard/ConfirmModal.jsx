import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function ConfirmModal({ title, message, onConfirm, onCancel }) {
  // Lock body scroll while modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={onCancel}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 8 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="relative bg-paper-card rounded-lg p-6 w-96 border border-line shadow-xl"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-stamp/10 rounded-md flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-stamp" />
            </div>
            <h2 className="text-lg font-semibold text-ink tracking-tight">{title}</h2>
          </div>

          <p className="text-ink-soft text-sm mb-6">{message}</p>

          <div className="flex gap-3 justify-end">
            <button onClick={onCancel} className="btn-secondary text-sm">Cancel</button>
            <button
              onClick={onConfirm}
              className="text-sm bg-danger text-white py-2.5 px-5 rounded-md hover:brightness-110 transition font-semibold"
            >
              Delete
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}