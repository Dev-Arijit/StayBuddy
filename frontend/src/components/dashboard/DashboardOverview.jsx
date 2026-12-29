import { useState, useEffect } from "react";
import API from "../../services/api";
import StatCard from "../ui/StatCard";
import Card from "../ui/Card";
import { StatCardSkeleton, ChartSkeleton } from "../ui/Skeleton";
import { Wallet, Building2, Clock, Phone, TrendingUp, ArrowUpRight } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const COLORS = ['#2D7A3A', '#B8943E', '#5C5347', '#C43E2A'];

const dummyMonthly = [
  { month: 'Jan', revenue: 64000 },
  { month: 'Feb', revenue: 72000 },
  { month: 'Mar', revenue: 81000 },
  { month: 'Apr', revenue: 95000 },
  { month: 'May', revenue: 108000 },
  { month: 'Jun', revenue: 122000 },
];

export default function DashboardOverview() {
  const [properties, setProperties] = useState([]);
  const [bookingStats, setBookingStats] = useState(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [propRes, statsRes] = await Promise.all([
          API.get("/properties/owner/me"),
          API.get("/bookings/owner/stats"),
        ]);

        if (propRes.data.success) setProperties(propRes.data.data);
        if (statsRes.data.success) {
          setBookingStats(statsRes.data.data.stats);
          const revenue = statsRes.data.data.monthlyRevenue;
          setMonthlyRevenue(revenue && revenue.length > 0 ? revenue : dummyMonthly);
        }
      } catch (err) {
        console.error(err);
        setMonthlyRevenue(dummyMonthly);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3"><ChartSkeleton /></div>
          <div className="lg:col-span-2"><ChartSkeleton height="h-48" /></div>
        </div>
      </div>
    );
  }

  const totalViews = properties.reduce((sum, p) => sum + (p.views || 0), 0);
  const totalContacts = properties.reduce((sum, p) => sum + (p.contactClicks || 0), 0);
  const totalRevenue = bookingStats?.totalRevenue || 0;

  const statCards = [
    {
      label: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString()}`,
      icon: Wallet,
      iconColor: "text-brass",
      iconBg: "bg-brass/10",
      change: 18,
      changeLabel: "Compared to last month",
    },
    {
      label: "Active Listings",
      value: properties.filter((p) => p.available).length,
      icon: Building2,
      iconColor: "text-verified",
      iconBg: "bg-verified/10",
      change: 5,
      changeLabel: `${properties.length} total listings`,
    },
    {
      label: "Pending Bookings",
      value: bookingStats?.pending || 0,
      icon: Clock,
      iconColor: "text-brass",
      iconBg: "bg-brass/10",
      changeLabel: "Awaiting review",
    },
    {
      label: "Total Enquiries",
      value: totalContacts,
      icon: Phone,
      iconColor: "text-ink-soft",
      iconBg: "bg-paper-warm",
      change: 12,
      changeLabel: `${totalViews} total views`,
    },
  ];

  const bookingPieData = [
    { name: 'Confirmed', value: bookingStats?.confirmed || 3 },
    { name: 'Pending', value: bookingStats?.pending || 2 },
    { name: 'Completed', value: bookingStats?.completed || 5 },
    { name: 'Cancelled', value: bookingStats?.cancelled || 1 },
  ];

  // Format revenue data for Recharts
  const chartData = monthlyRevenue.map((m) => ({
    name: m.month,
    revenue: m.revenue,
  }));

  const formatCurrency = (value) => `₹${(value / 1000).toFixed(0)}k`;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight font-display">Dashboard Overview</h1>
          <p className="text-ink-soft text-sm mt-1">Welcome back. Here's what's happening with your properties.</p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button className="btn-secondary text-xs flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            Last 30 Days
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {statCards.map((card, i) => (
          <StatCard key={card.label} {...card} index={i} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-5">
        {/* Revenue Chart */}
        <Card className="lg:col-span-3" hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-ink tracking-tight">Revenue Overview</h2>
              <p className="text-xs text-ink-muted mt-0.5">Monthly revenue trend</p>
            </div>
            <span className="text-[10px] text-ink-muted bg-paper-warm px-3 py-1.5 rounded-md font-mono uppercase tracking-wider">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B8943E" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#B8943E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E0D4" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8B8177' }} dy={8} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8B8177' }} tickFormatter={formatCurrency} />
              <Tooltip
                formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                contentStyle={{
                  background: '#FFFFFF',
                  border: '1px solid #D9D0C3',
                  borderRadius: '8px',
                  boxShadow: '0 4px 16px rgba(26,22,16,0.08)',
                  padding: '12px 16px',
                }}
                labelStyle={{ color: '#1A1610', fontWeight: 600, fontSize: 13 }}
                itemStyle={{ color: '#5C5347', fontSize: 12 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#B8943E"
                strokeWidth={2.5}
                fill="url(#revenueGradient)"
                dot={{ r: 4, fill: '#B8943E', strokeWidth: 2, stroke: '#FFFFFF' }}
                activeDot={{ r: 6, fill: '#B8943E', strokeWidth: 2, stroke: '#FFFFFF' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Booking Breakdown Pie Chart */}
        <Card className="lg:col-span-2" hover={false}>
          <h2 className="text-lg font-semibold text-ink tracking-tight mb-2">Booking Status</h2>
          <p className="text-xs text-ink-muted mb-4">Distribution by status</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={bookingPieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
              >
                {bookingPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#FFFFFF',
                  border: '1px solid #D9D0C3',
                  borderRadius: '8px',
                  boxShadow: '0 4px 16px rgba(26,22,16,0.08)',
                  padding: '8px 12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            {bookingPieData.map((entry, i) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                <span className="text-xs text-ink-soft">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-line">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-muted font-mono">Total Bookings</p>
              <p className="text-lg font-bold text-ink">{bookingStats?.total || 0}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-muted font-mono">Avg. Revenue</p>
              <p className="text-lg font-bold text-ink">
                ₹{bookingStats?.total ? Math.round(totalRevenue / Math.max(bookingStats.total, 1)).toLocaleString() : "0"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Properties List */}
      <Card hover={false}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-ink tracking-tight">Your Listings</h2>
          <span className="text-[10px] font-semibold px-2.5 py-1 rounded font-mono uppercase tracking-wider bg-verified/10 text-verified border border-verified/20">
            {properties.filter((p) => p.available).length} Active
          </span>
        </div>
        {properties.length === 0 ? (
          <p className="text-ink-soft text-sm">No properties yet. Add a property to get started.</p>
        ) : (
          <div className="space-y-3">
            {properties.slice(0, 5).map((p, i) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
                className="flex items-center gap-4 p-3 rounded-lg bg-paper border border-line hover:border-brass/30 transition-colors"
              >
                <img
                  src={p.images?.[0] || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=100&h=80&fit=crop"}
                  alt={p.title}
                  className="w-14 h-12 object-cover rounded-md shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{p.title}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{p.location}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-brass-dim font-mono">₹{p.price?.toLocaleString()}/mo</p>
                  <p className="text-xs text-ink-muted">{p.views || 0} views</p>
                </div>
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded font-mono ${p.available ? "bg-verified/10 text-verified border border-verified/20" : "bg-stamp/10 text-stamp border border-stamp/20"}`}>
                  {p.available ? "Live" : "Off"}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
