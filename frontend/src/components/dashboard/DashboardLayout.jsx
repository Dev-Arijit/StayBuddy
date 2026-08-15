import { useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function DashboardLayout({ sidebar, children }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-57px)] bg-bg relative">

      {/* Mobile Sidebar Toggle */}
      <div className="md:hidden bg-card border-b border-border p-3 flex justify-between items-center fixed top-[57px] w-full z-20">
        <span className="text-sm font-semibold text-text-primary">Menu</span>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary rounded-[8px] p-1.5 hover:bg-surface-bright transition-colors"
          aria-label="Toggle sidebar"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-20 md:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar — sticky with its own scroll */}
      <aside
        className={`fixed md:sticky top-[57px] left-0 z-30 w-[220px] bg-card border-r border-border px-4 py-4 transition-transform transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 h-[calc(100vh-57px)] overflow-y-auto shrink-0`}
      >
        <div onClick={() => setIsOpen(false)}>
          {sidebar}
        </div>
      </aside>

      {/* Main Content — uses natural page scroll so ScrollToTop works */}
      <main className="flex-1 mt-12 md:mt-0 w-full min-w-0">
        <div className="p-4 md:px-5 md:py-4 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}