import { useState, useEffect } from "react";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";
import StatCard from "../ui/StatCard";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import { StatCardSkeleton } from "../ui/Skeleton";
import { CalendarDays, CheckCircle, Wallet, CalendarOff, Filter, Download } from "lucide-react";
import { motion } from "framer-motion";

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const toast = useToast();

  useEffect(() => {
    API.get("/bookings/owner")
      .then((res) => { if (res.data.success) setBookings(res.data.data); })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const res = await API.put(`/bookings/${id}/status`, { status });
      if (res.data.success) {
        setBookings((prev) => prev.map((b) => (b._id === id ? res.data.data : b)));
        toast.success(`Booking ${status}!`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const statusMap = {
    confirmed: { variant: "success", label: "Confirmed" },
    pending: { variant: "warning", label: "Pending" },
    completed: { variant: "info", label: "Completed" },
    cancelled: { variant: "danger", label: "Cancelled" },
  };

  const totalRevenue = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((s, b) => s + (b.amount || 0), 0);

  const filtered = filter === "all" ? bookings : bookings.filter(b => b.status === filter);

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Bookings</h1>
          <p className="text-sm text-text-secondary mt-1">Manage booking requests and track tenant schedules.</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button className="btn-secondary text-xs flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            Filter
          </button>
          <button className="btn-primary text-xs flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <StatCard label="Total Bookings" value={bookings.length} icon={CalendarDays} iconColor="text-primary" iconBg="bg-primary/10" index={0} />
        <StatCard label="Active" value={bookings.filter((b) => b.status === "confirmed").length} icon={CheckCircle} iconColor="text-success" iconBg="bg-success/10" index={1} />
        <StatCard label="Revenue" value={`₹${totalRevenue.toLocaleString()}`} icon={Wallet} iconColor="text-primary" iconBg="bg-primary/10" index={2} />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
        {["all", "pending", "confirmed", "completed", "cancelled"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-4 py-2 rounded-[10px] font-medium capitalize transition-all whitespace-nowrap ${
              filter === f
                ? "bg-primary text-white shadow-sm"
                : "bg-card text-text-secondary border border-border hover:border-primary/30 hover:text-primary"
            }`}
          >
            {f === "all" ? "All" : f} {f !== "all" && `(${bookings.filter(b => b.status === f).length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card hover={false} padding="p-0">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 skeleton rounded-[12px]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={CalendarOff} title="No bookings found" description="When students book your properties, they'll appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-surface-bright/50">
                  {["Property", "Tenant", "Check-in", "Check-out", "Amount", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-text-muted font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((booking, i) => {
                  const sc = statusMap[booking.status] || statusMap.pending;
                  return (
                    <motion.tr
                      key={booking._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border last:border-b-0 hover:bg-surface-bright/30 transition-colors"
                    >
                      <td className="px-4 py-3 text-text-primary text-sm font-medium">{booking.property?.title || "—"}</td>
                      <td className="px-4 py-3">
                        <p className="text-text-primary text-sm">{booking.tenant?.name || "—"}</p>
                        <p className="text-text-muted text-xs">{booking.tenant?.email || ""}</p>
                      </td>
                      <td className="px-4 py-3 text-text-secondary text-sm">
                        {booking.checkIn ? new Date(booking.checkIn).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-text-secondary text-sm">
                        {booking.checkOut ? new Date(booking.checkOut).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-primary text-sm font-semibold">₹{(booking.amount || 0).toLocaleString()}/mo</td>
                      <td className="px-4 py-3">
                        <Badge variant={sc.variant} dot>{sc.label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {booking.status === "pending" && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateStatus(booking._id, "confirmed")}
                              className="text-success text-xs font-semibold hover:underline"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => updateStatus(booking._id, "cancelled")}
                              className="text-danger text-xs font-semibold hover:underline"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {booking.status === "confirmed" && (
                          <button
                            onClick={() => updateStatus(booking._id, "completed")}
                            className="text-primary text-xs font-semibold hover:underline"
                          >
                            Complete
                          </button>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
