import { useState, useEffect } from "react";
import API from "../../services/api";
import { useToast } from "../../context/ToastContext";
import StatCard from "../ui/StatCard";
import Card from "../ui/Card";
import { StatCardSkeleton, ChartSkeleton } from "../ui/Skeleton";
import { Wallet, Clock, CheckCircle, TrendingUp } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";

export default function Revenue() {
  const [bookings, setBookings] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes, statsRes] = await Promise.all([
          API.get("/bookings/owner"),
          API.get("/bookings/owner/stats"),
        ]);
        if (bookingsRes.data.success) setBookings(bookingsRes.data.data);
        if (statsRes.data.success) {
          const rev = statsRes.data.data.monthlyRevenue;
          setMonthlyRevenue(rev && rev.length > 0 ? rev : [
            { month: 'Jan', revenue: 64000, count: 8 },
            { month: 'Feb', revenue: 72000, count: 10 },
            { month: 'Mar', revenue: 81000, count: 12 },
            { month: 'Apr', revenue: 95000, count: 14 },
            { month: 'May', revenue: 108000, count: 16 },
            { month: 'Jun', revenue: 122000, count: 18 },
          ]);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <StatCardSkeleton key={i} />)}
        </div>
        <ChartSkeleton />
        <ChartSkeleton height="h-48" />
      </div>
    );
  }

  const confirmedBookings = bookings.filter((b) => b.status === "confirmed" || b.status === "completed");
  const totalRevenue = confirmedBookings.reduce((s, b) => s + (b.amount || 0), 0);
  const pendingRevenue = bookings
    .filter((b) => b.status === "pending")
    .reduce((s, b) => s + (b.amount || 0), 0);

  const chartData = monthlyRevenue.map((m) => ({
    name: m.month,
    revenue: m.revenue,
    bookings: m.count || 0,
  }));

  const formatCurrency = (value) => `₹${(value / 1000).toFixed(0)}k`;

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Revenue</h1>
          <p className="text-sm text-text-secondary mt-1">Track your earnings from confirmed bookings.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <StatCard label="Total Earned" value={`₹${totalRevenue.toLocaleString()}`} icon={Wallet} iconColor="text-primary" iconBg="bg-primary/10" change={18} changeLabel="vs last month" index={0} />
        <StatCard label="Pending Revenue" value={`₹${pendingRevenue.toLocaleString()}`} icon={Clock} iconColor="text-warning" iconBg="bg-warning/10" changeLabel="Awaiting confirmation" index={1} />
        <StatCard label="Confirmed Bookings" value={confirmedBookings.length} icon={CheckCircle} iconColor="text-success" iconBg="bg-success/10" change={12} changeLabel="Active revenue sources" index={2} />
      </div>

      {/* Revenue Area Chart */}
      <Card className="mb-4" hover={false}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-text-primary tracking-tight">Revenue Trend</h2>
            <p className="text-xs text-text-muted mt-0.5">Monthly breakdown</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-success font-semibold bg-success/10 px-3 py-1.5 rounded-[8px]">
            <TrendingUp className="w-3.5 h-3.5" />
            +18% growth
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6D28D9" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#6D28D9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} dy={8} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} tickFormatter={formatCurrency} />
            <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']} />
            <Area type="monotone" dataKey="revenue" stroke="#6D28D9" strokeWidth={2.5} fill="url(#revGrad)" dot={{ r: 4, fill: '#6D28D9', strokeWidth: 2, stroke: '#FFF' }} activeDot={{ r: 6 }} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Bookings Bar Chart */}
      <Card className="mb-4" hover={false}>
        <h2 className="text-lg font-semibold text-text-primary tracking-tight mb-4">Monthly Bookings</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} dy={8} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
            <Tooltip />
            <Bar dataKey="bookings" fill="#0EA5E9" radius={[6, 6, 0, 0]} barSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Recent Transactions */}
      <Card hover={false} padding="p-0">
        <div className="p-5 border-b border-border">
          <h2 className="text-lg font-semibold text-text-primary tracking-tight">Recent Transactions</h2>
        </div>
        {confirmedBookings.length === 0 ? (
          <div className="p-12 text-center">
            <Wallet className="w-10 h-10 text-text-muted mx-auto mb-3" />
            <p className="text-sm text-text-secondary">No confirmed bookings yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {confirmedBookings.slice(0, 10).map((b, i) => (
              <motion.div
                key={b._id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className="flex items-center gap-4 p-4 hover:bg-surface-bright/50 transition-colors"
              >
                <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center shrink-0">
                  <CheckCircle className="w-4 h-4 text-success" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{b.property?.title || "Property"}</p>
                  <p className="text-xs text-text-muted">{b.tenant?.name} · {new Date(b.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-success">+₹{(b.amount || 0).toLocaleString()}</p>
                  <p className="text-xs text-text-muted capitalize">{b.status}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
