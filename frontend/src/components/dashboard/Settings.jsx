import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import API from "../../services/api";
import { motion } from "framer-motion";
import {
  Lock, Eye, EyeOff, Bell, BookOpen, MessageSquare, Tag, BarChart3,
  AlertTriangle, Trash2, Loader2, KeyRound,
} from "lucide-react";

export default function Settings() {
  const toast = useToast();

  // Password change
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwLoading, setPwLoading] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  // Notifications (local state, no backend needed)
  const [notifSettings, setNotifSettings] = useState({
    bookingUpdates: true,
    newMessages: true,
    promotions: false,
    weeklyReport: true,
  });

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    setPwLoading(true);
    try {
      const res = await API.put("/auth/change-password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      if (res.data.success) {
        toast.success("Password changed successfully!");
        setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    }
    setPwLoading(false);
  };

  const toggleNotif = (key) => {
    setNotifSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    toast.info("Notification preference updated");
  };

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
  const fadeUp = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  const notifItems = [
    { key: "bookingUpdates", label: "Booking Updates", desc: "Get notified when your booking status changes", icon: BookOpen },
    { key: "newMessages", label: "New Messages", desc: "Receive alerts for new messages from owners/students", icon: MessageSquare },
    { key: "weeklyReport", label: "Weekly Report", desc: "Get a weekly summary of your activity (Owners)", icon: BarChart3 },
    { key: "promotions", label: "Promotions", desc: "Receive promotional offers and discounts", icon: Tag },
  ];

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <motion.h1 variants={fadeUp} className="text-2xl font-bold text-text-primary tracking-tight mb-1">Settings</motion.h1>
      <motion.p variants={fadeUp} className="text-sm text-text-secondary mb-5">Manage your account security and preferences.</motion.p>

      <div className="space-y-4 max-w-2xl">

        {/* Password Change */}
        <motion.div variants={fadeUp} className="bg-card rounded-[16px] border border-border p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-[12px] bg-primary/10 flex items-center justify-center">
              <Lock className="w-4.5 h-4.5 text-primary" />
            </div>
            <h2 className="text-base font-semibold text-text-primary">Change Password</h2>
          </div>

          <form onSubmit={handlePwSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPw ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  className="input-base w-full text-sm input-has-icon-right"
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw(!showCurrentPw)}
                  className="input-icon-right text-text-muted hover:text-text-primary transition-colors"
                >
                  {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPw ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    required
                    minLength={6}
                    className="input-base w-full text-sm input-has-icon-right"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="input-icon-right text-text-muted hover:text-text-primary transition-colors"
                  >
                    {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Repeat password"
                  required
                  className="input-base w-full text-sm"
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={pwLoading}
              className="btn-primary text-sm py-2.5 px-5 flex items-center gap-2 disabled:opacity-50"
            >
              {pwLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  Update Password
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Notification Preferences */}
        <motion.div variants={fadeUp} className="bg-card rounded-[16px] border border-border p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-[12px] bg-primary/10 flex items-center justify-center">
              <Bell className="w-4.5 h-4.5 text-primary" />
            </div>
            <h2 className="text-base font-semibold text-text-primary">Notification Preferences</h2>
          </div>

          <div className="space-y-4">
            {notifItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.key} className="flex items-center justify-between gap-4 py-2">
                  <div className="flex items-start gap-3">
                    <Icon className="w-4 h-4 text-text-muted mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-text-primary">{item.label}</p>
                      <p className="text-xs text-text-secondary mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  {/* Toggle switch */}
                  <button
                    onClick={() => toggleNotif(item.key)}
                    className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${
                      notifSettings[item.key] ? "bg-primary" : "bg-border"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        notifSettings[item.key] ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div variants={fadeUp} className="bg-danger/5 rounded-[16px] border border-danger/20 p-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-[12px] bg-danger/10 flex items-center justify-center">
              <AlertTriangle className="w-4.5 h-4.5 text-danger" />
            </div>
            <h2 className="text-base font-semibold text-danger">Danger Zone</h2>
          </div>
          <p className="text-sm text-danger/80 mb-4">Once you delete your account, there is no going back.</p>
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => toast.error("Please contact support@staybuddy.com to delete your account")}
            className="text-sm text-danger border border-danger/30 px-4 py-2 rounded-[12px] hover:bg-danger/10 transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete Account
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
}
