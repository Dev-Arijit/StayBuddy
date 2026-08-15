import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import { motion } from "framer-motion";
import { Home, Clock, IndianRupee, History, Heart, MapPin, Search, Bookmark, ArrowRight } from "lucide-react";
import StatCard from "../ui/StatCard";
import { StatCardSkeleton } from "../ui/Skeleton";

export default function StudentOverview() {
  const { user } = useAuth();
  const [data, setData] = useState({ wishlist: [], recentlyViewed: [] });
  const [bookingStats, setBookingStats] = useState({ active: 0, pending: 0, spent: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, bookRes] = await Promise.all([
          API.get("/users/dashboard"),
          API.get("/bookings/my"),
        ]);
        if (dashRes.data.success) setData(dashRes.data.data);
        if (bookRes.data.success) {
          const bookings = bookRes.data.data;
          setBookingStats({
            active: bookings.filter((b) => b.status === "confirmed").length,
            pending: bookings.filter((b) => b.status === "pending").length,
            spent: bookings
              .filter((b) => b.status === "confirmed" || b.status === "completed")
              .reduce((s, b) => s + (b.amount || 0), 0),
          });
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
  const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <StatCardSkeleton key={i} />)}
        </div>
        <div className="h-48 skeleton rounded-[16px]" />
        <div className="h-48 skeleton rounded-[16px]" />
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      {/* Welcome */}
      <motion.div variants={fadeUp} className="mb-5">
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">
          Welcome back, {user?.name?.split(" ")[0]}! 👋
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Here&apos;s an overview of your housing journey.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <StatCard icon={Home} title="Active Stay" value={bookingStats.active} color="primary" />
        <StatCard icon={Clock} title="Pending Requests" value={bookingStats.pending} color="warning" />
        <StatCard icon={IndianRupee} title="Total Spent" value={`₹${bookingStats.spent.toLocaleString()}`} color="secondary" />
      </motion.div>

      {/* Recently Viewed */}
      <motion.div variants={fadeUp} className="bg-card rounded-[16px] border border-border p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text-primary tracking-tight flex items-center gap-2">
            <History className="w-4.5 h-4.5 text-text-secondary" />
            Recently Viewed
          </h2>
          <Link to="/listings" className="text-xs text-primary hover:underline font-medium flex items-center gap-1">
            Browse more <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {data.recentlyViewed.length === 0 ? (
          <div className="text-center py-8">
            <Search className="w-8 h-8 text-text-muted mb-2 mx-auto" />
            <p className="text-sm text-text-secondary">No recently viewed rooms.</p>
            <Link to="/listings" className="text-primary text-sm hover:underline mt-1 inline-block">Explore listings</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.recentlyViewed.slice(0, 4).map((p) => (
              <Link
                key={p._id}
                to={`/property/${p._id}`}
                className="flex gap-3 p-3 rounded-[12px] bg-surface-hover/50 border border-border hover:border-primary/30 transition-all group"
              >
                <img
                  src={p.images?.[0] || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=100&h=80&fit=crop"}
                  alt={p.title}
                  className="w-14 h-12 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors truncate">{p.title}</p>
                  <p className="text-xs text-text-muted flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    {p.location}
                  </p>
                  <p className="text-xs text-primary font-semibold mt-0.5">₹{p.price?.toLocaleString()}/mo</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>

      {/* Saved Rooms */}
      <motion.div variants={fadeUp} className="bg-card rounded-[16px] border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text-primary tracking-tight flex items-center gap-2">
            <Heart className="w-4.5 h-4.5 text-danger" />
            Saved Rooms
          </h2>
          <span className="text-xs text-text-muted">{data.wishlist.length} saved</span>
        </div>

        {data.wishlist.length === 0 ? (
          <div className="text-center py-8">
            <Bookmark className="w-8 h-8 text-text-muted mb-2 mx-auto" />
            <p className="text-sm text-text-secondary">No saved rooms yet.</p>
            <Link to="/listings" className="text-primary text-sm hover:underline mt-1 inline-block">Browse and save rooms</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.wishlist.slice(0, 4).map((p) => (
              <Link
                key={p._id}
                to={`/property/${p._id}`}
                className="flex gap-3 p-3 rounded-[12px] bg-surface-hover/50 border border-border hover:border-primary/30 transition-all group"
              >
                <img
                  src={p.images?.[0] || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=100&h=80&fit=crop"}
                  alt={p.title}
                  className="w-14 h-12 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors truncate">{p.title}</p>
                  <p className="text-xs text-text-muted flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    {p.location}
                  </p>
                  <p className="text-xs text-primary font-semibold mt-0.5">₹{p.price?.toLocaleString()}/mo</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
