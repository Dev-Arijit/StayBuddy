import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { motion } from "framer-motion";
import { User, Mail, Phone, Lock, Eye, EyeOff, GraduationCap, Building2, Loader2 } from "lucide-react";

function Register() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    college: "",
    role: "student",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const res = await API.post("/auth/register", form);
      if (res.data.success) {
        const { token, user } = res.data.data;
        login(user, token);
        toast.success(`Account created! Welcome, ${user.name}!`);
        navigate("/dashboard");
      } else {
        toast.error(res.data.message || "Registration failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-felt px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg"
      >
        {/* Brand */}
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-white tracking-tight hover:opacity-80 transition-opacity font-heading">
            Stay<span className="text-brass-light">Buddy</span>
          </Link>
          <p className="text-sm text-white/50 mt-1">Create your account to get started</p>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          onSubmit={handleSubmit}
          className="bg-paper-card p-8 rounded-lg border border-line space-y-5 shadow-xl"
        >
          <h1 className="text-xl font-bold text-ink tracking-tight text-center font-display">Create Account</h1>

          {/* Role Selector */}
          <div>
            <label className="text-[10px] uppercase tracking-wider text-ink-muted block mb-2 font-medium">
              I am a...
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "student", label: "Student", icon: GraduationCap, desc: "Looking for accommodation" },
                { value: "owner", label: "Property Owner", icon: Building2, desc: "Listing my property" },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    id={`role-${opt.value}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setForm({ ...form, role: opt.value })}
                    className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 text-center transition-all ${
                      form.role === opt.value
                        ? "border-brass bg-brass/5 text-brass-dim"
                        : "border-line text-ink-soft hover:border-brass/40"
                    }`}
                  >
                    <Icon size={24} />
                    <div>
                      <p className="text-sm font-semibold">{opt.label}</p>
                      <p className="text-[10px] opacity-75 mt-0.5">{opt.desc}</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Name & Phone */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1.5 font-medium">
                Full Name
              </label>
              <div className="relative">
                <User size={16} className="input-icon-left text-ink-muted" />
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  placeholder="Rahul Sharma"
                  required
                  className="input-base w-full text-sm input-has-icon-left"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1.5 font-medium">
                Phone (optional)
              </label>
              <div className="relative">
                <Phone size={16} className="input-icon-left text-ink-muted" />
                <input
                  id="register-phone"
                  name="phone"
                  type="tel"
                  placeholder="+91 9876543210"
                  className="input-base w-full text-sm input-has-icon-left"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1.5 font-medium">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="input-icon-left text-ink-muted" />
              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="you@university.edu"
                required
                className="input-base w-full text-sm input-has-icon-left"
                value={form.email}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* College (students only) */}
          {form.role === "student" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1.5 font-medium">
                College / University (optional)
              </label>
              <div className="relative">
                <GraduationCap size={16} className="input-icon-left text-ink-muted" />
                <input
                  id="register-college"
                  name="college"
                  type="text"
                  placeholder="IIT Bombay"
                  className="input-base w-full text-sm input-has-icon-left"
                  value={form.college}
                  onChange={handleChange}
                />
              </div>
            </motion.div>
          )}

          {/* Password */}
          <div>
            <label className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1.5 font-medium">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="input-icon-left text-ink-muted" />
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Min. 6 characters"
                required
                minLength={6}
                className="input-base w-full text-sm input-has-icon-left input-has-icon-right"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="input-icon-right text-ink-muted hover:text-ink transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            id="register-submit"
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating account...
              </>
            ) : (
              `Create ${form.role === "owner" ? "Owner" : "Student"} Account`
            )}
          </motion.button>

          <p className="text-center text-sm text-ink-soft">
            Already have an account?{" "}
            <Link to="/login" className="text-stamp hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </motion.form>
      </motion.div>
    </div>
  );
}

export default Register;