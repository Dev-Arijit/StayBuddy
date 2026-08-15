import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import API from "../../services/api";
import { motion } from "framer-motion";
import { User, Mail, Phone, GraduationCap, FileText, Save, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    college: user?.college || "",
    bio: user?.bio || "",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put("/users/profile", form);
      if (res.data.success) {
        updateUser(res.data.data);
        toast.success("Profile updated successfully!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    }
    setSaving(false);
  };

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
  const fadeUp = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <motion.h1 variants={fadeUp} className="text-2xl font-bold text-text-primary tracking-tight mb-1">Profile</motion.h1>
      <motion.p variants={fadeUp} className="text-sm text-text-secondary mb-5">Manage your personal information.</motion.p>

      <div className="grid md:grid-cols-3 gap-5">
        {/* Avatar card */}
        <motion.div variants={fadeUp} className="md:col-span-1">
          <div className="bg-card rounded-[16px] border border-border p-6 text-center">
            {/* Gradient avatar bg */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 border-2 border-primary/20 flex items-center justify-center text-primary text-3xl font-bold mx-auto mb-4">
              {user?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <h3 className="font-semibold text-text-primary">{user?.name}</h3>
            <p className="text-xs text-text-muted capitalize mt-0.5">{user?.role}</p>
            {user?.college && (
              <p className="text-xs text-text-secondary mt-2 flex items-center justify-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" />
                {user.college}
              </p>
            )}
            <div className="mt-4 pt-4 border-t border-border space-y-2 text-left">
              {[
                { icon: Mail, value: user?.email },
                { icon: Phone, value: user?.phone || "Not set" },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-center gap-2 text-xs text-text-secondary">
                    <Icon className="w-3.5 h-3.5 text-text-muted" />
                    {item.value}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Edit Form */}
        <motion.div variants={fadeUp} className="md:col-span-2">
          <form onSubmit={handleSubmit} className="bg-card rounded-[16px] border border-border p-6 space-y-5">
            <h2 className="text-base font-semibold text-text-primary mb-2">Edit Information</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="input-icon-left text-text-muted" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="input-base w-full text-sm input-has-icon-left"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Phone</label>
                <div className="relative">
                  <Phone className="input-icon-left text-text-muted" />
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 9876543210"
                    className="input-base w-full text-sm input-has-icon-left"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="input-icon-left text-text-muted" />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input-base w-full text-sm input-has-icon-left"
                  required
                />
              </div>
            </div>

            {user?.role === "student" && (
              <div>
                <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">College / University</label>
                <div className="relative">
                  <GraduationCap className="input-icon-left text-text-muted" />
                  <input
                    name="college"
                    value={form.college}
                    onChange={handleChange}
                    placeholder="IIT Bombay"
                    className="input-base w-full text-sm input-has-icon-left"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[10px] uppercase tracking-wider text-text-muted block mb-1.5">Bio</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows={3}
                placeholder="Tell us a little about yourself..."
                className="input-base w-full text-sm resize-none"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={saving}
              className="btn-primary text-sm py-2.5 px-6 flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
}
