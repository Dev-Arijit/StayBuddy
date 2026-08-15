import { useState, useEffect } from "react";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { motion } from "framer-motion";
import {
  CalendarCheck, History, Inbox, MapPin, XCircle,
  Moon, IndianRupee, CalendarDays, CheckCircle, Clock, Ban, CalendarX,
} from "lucide-react";
import Badge from "../ui/Badge";
import StatCard from "../ui/StatCard";

export default function StudentBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    API.get("/bookings/my")
      .then((res) => { if (res.data.success) setBookings(res.data.data); })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const cancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      const res = await API.put(`/bookings/${id}/cancel`);
      if (res.data.success) {
        setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status: "cancelled" } : b)));
        toast.success("Booking cancelled");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel booking");
    }
  };

  const current = bookings.filter((b) => b.status === "confirmed" || b.status === "pending");
  const past = bookings.filter((b) => b.status === "completed" || b.status === "cancelled");

  const totalNights = bookings
    .filter((b) => b.status === "completed" || b.status === "confirmed")
    .reduce((sum, b) => {
      if (b.checkIn && b.checkOut) {
        const diff = new Date(b.checkOut) - new Date(b.checkIn);
        return sum + Math.ceil(diff / (1000 * 60 * 60 * 24));
      }
      return sum;
    }, 0);

  const totalSpent = bookings
    .filter((b) => b.status === "completed" || b.status === "confirmed")
    .reduce((sum, b) => sum + (b.amount || 0), 0);

  const statusConfig = {
    confirmed: { variant: "success", icon: CheckCircle, label: "Active" },
    pending: { variant: "warning", icon: Clock, label: "Pending" },
    completed: { variant: "info", icon: CheckCircle, label: "Completed" },
    cancelled: { variant: "danger", icon: Ban, label: "Cancelled" },
  };

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
  const fadeUp = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <motion.h1 variants={fadeUp} className="text-2xl font-bold text-text-primary tracking-tight mb-1">My Bookings</motion.h1>
      <motion.p variants={fadeUp} className="text-sm text-text-secondary mb-5">
        View your current stays and booking history.
      </motion.p>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 skeleton rounded-[16px]" />
          ))}
        </div>
      ) : (
        <>
          {/* Current & Upcoming */}
          <motion.div variants={fadeUp} className="mb-5">
            <h2 className="text-lg font-semibold text-text-primary tracking-tight mb-4 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-primary" />
              Current & Upcoming
            </h2>
            {current.length === 0 ? (
              <div className="bg-card rounded-[16px] border border-border p-8 text-center">
                <CalendarX className="w-8 h-8 text-text-muted mb-2 mx-auto" />
                <p className="text-sm text-text-secondary">No active bookings.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {current.map((booking) => {
                  const sc = statusConfig[booking.status] || statusConfig.pending;
                  const StatusIcon = sc.icon;
                  return (
                    <motion.div
                      key={booking._id}
                      variants={fadeUp}
                      className="bg-card rounded-[16px] border border-border p-5 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-text-primary font-semibold tracking-tight">
                              {booking.property?.title || "Property"}
                            </h3>
                            <Badge variant={sc.variant}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {sc.label}
                            </Badge>
                          </div>
                          <p className="text-xs text-text-secondary flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {booking.property?.location || "—"}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-primary font-bold">
                            ₹{(booking.amount || 0).toLocaleString()}
                          </span>
                          {booking.status === "pending" && (
                            <button
                              onClick={() => cancelBooking(booking._id)}
                              className="text-xs text-danger border border-danger/30 px-3 py-1.5 rounded-[12px] hover:bg-danger/10 transition-colors flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Cancel
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-text-muted">Check In</p>
                          <p className="text-sm text-text-primary mt-0.5">
                            {booking.checkIn
                              ? new Date(booking.checkIn).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                              : "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-text-muted">Check Out</p>
                          <p className="text-sm text-text-primary mt-0.5">
                            {booking.checkOut
                              ? new Date(booking.checkOut).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                              : "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-text-muted">Amount Paid</p>
                          <p className="text-sm text-primary font-medium mt-0.5">
                            ₹{(booking.amount || 0).toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-text-muted">Owner</p>
                          <p className="text-sm text-text-primary mt-0.5">
                            {booking.owner?.name || "—"}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Past Bookings */}
          <motion.div variants={fadeUp} className="mb-5">
            <h2 className="text-lg font-semibold text-text-primary tracking-tight mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-text-secondary" />
              Past Bookings
            </h2>
            {past.length === 0 ? (
              <div className="bg-card rounded-[16px] border border-border p-8 text-center">
                <Inbox className="w-8 h-8 text-text-muted mb-2 mx-auto" />
                <p className="text-sm text-text-secondary">No past bookings.</p>
              </div>
            ) : (
              <div className="bg-card rounded-[16px] border border-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        {["Room", "Stay Period", "Status", "Amount"].map((h) => (
                          <th
                            key={h}
                            className="text-left p-4 text-[10px] uppercase tracking-wider text-text-muted font-medium"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {past.map((booking) => {
                        const sc = statusConfig[booking.status] || statusConfig.completed;
                        const StatusIcon = sc.icon;
                        return (
                          <tr
                            key={booking._id}
                            className="border-b border-border last:border-b-0 hover:bg-surface-hover transition-colors"
                          >
                            <td className="p-4">
                              <p className="text-text-primary text-sm font-medium">
                                {booking.property?.title || "—"}
                              </p>
                              <p className="text-text-muted text-xs">
                                {booking.property?.location || ""}
                              </p>
                            </td>
                            <td className="p-4 text-text-secondary text-sm">
                              {booking.checkIn
                                ? new Date(booking.checkIn).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                                : "—"}{" "}
                              -{" "}
                              {booking.checkOut
                                ? new Date(booking.checkOut).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                                : "—"}
                            </td>
                            <td className="p-4">
                              <Badge variant={sc.variant}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {sc.label}
                              </Badge>
                            </td>
                            <td className="p-4 text-primary text-sm font-medium">
                              ₹{(booking.amount || 0).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>

          {/* Stats Footer */}
          <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard icon={Moon} title="Total Nights Stayed" value={`${totalNights} nights`} color="primary" />
            <StatCard icon={IndianRupee} title="Total Spent" value={`₹${totalSpent.toLocaleString()}`} color="secondary" />
            <StatCard icon={CalendarDays} title="Total Bookings" value={bookings.length} color="default" />
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
