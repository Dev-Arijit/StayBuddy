import { useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function DashboardLayout({ sidebar, children }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-57px)] bg-paper relative">

      {/* Mobile Sidebar Toggle */}
      <div className="md:hidden bg-paper-card border-b border-line p-3 flex justify-between items-center fixed top-[57px] w-full z-20">
        <span className="text-sm font-semibold text-ink">Menu</span>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-ink-soft focus:outline-none focus:ring-2 focus:ring-brass rounded-md p-1.5 hover:bg-paper-warm transition-colors"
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
            className="fixed inset-0 bg-felt/40 backdrop-blur-sm z-20 md:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar — dark felt directory sidebar */}
      <aside
        className={`fixed md:sticky top-[57px] left-0 z-30 w-[220px] bg-felt border-r border-felt-soft px-4 py-4 transition-transform transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 h-[calc(100vh-57px)] overflow-y-auto shrink-0`}
      >
        <div onClick={() => setIsOpen(false)}>
          {sidebar}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 mt-12 md:mt-0 w-full min-w-0">
        <div className="p-4 md:px-6 md:py-5 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}