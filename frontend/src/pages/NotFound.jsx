import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Search, Building2 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background-base to-primary/10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <div className="relative inline-block mb-6">
          <span className="text-8xl md:text-9xl font-extrabold text-primary/10 select-none">404</span>
          <span className="absolute inset-0 flex items-center justify-center">
            <Building2 className="w-16 h-16 text-primary/40" />
          </span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-text-primary tracking-tight mb-3">
          Room Not Found
        </h1>
        <p className="text-text-secondary text-sm mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary text-sm py-3 px-6 flex items-center justify-center gap-2">
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <Link to="/listings" className="btn-secondary text-sm py-3 px-6 flex items-center justify-center gap-2">
            <Search className="w-4 h-4" />
            Browse Listings
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
