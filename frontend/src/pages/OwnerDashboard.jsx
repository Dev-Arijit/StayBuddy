import { useState, useEffect, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import DashboardOverview from "../components/dashboard/DashboardOverview";
import OwnerProperties from "../components/dashboard/OwnerProperties";
import AddPropertyForm from "../components/dashboard/AddPropertyForm";
import Bookings from "../components/dashboard/Bookings";
import Revenue from "../components/dashboard/Revenue";
import ProfilePage from "../components/dashboard/ProfilePage";
import Settings from "../components/dashboard/Settings";
import {
  LayoutDashboard, Building2, CalendarDays, Wallet, User, Settings as SettingsIcon,
  Plus, HelpCircle, LogOut
} from "lucide-react";

export default function OwnerDashboard() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const initialTab = params.get("tab") || "overview";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Scroll content to top when switching tabs
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [activeTab]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = [
    { key: "overview",   label: "Overview",       icon: LayoutDashboard },
    { key: "properties", label: "Properties",     icon: Building2 },
    { key: "bookings",   label: "Bookings",       icon: CalendarDays },
    { key: "revenue",    label: "Revenue",        icon: Wallet },
    { key: "profile",    label: "Profile",        icon: User },
    { key: "settings",   label: "Settings",       icon: SettingsIcon },
  ];

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-on-surface tracking-tight">Management</h2>
        <p className="text-xs text-on-muted mt-0.5">StayBuddy Admin</p>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const IconComp = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`flex items-center gap-2.5 w-full text-left py-2.5 px-3 rounded-lg transition-colors text-sm ${
                activeTab === item.key
                  ? "bg-primary/10 text-primary font-medium border border-primary/15"
                  : "text-on-surface-variant hover:bg-surface-bright hover:text-on-surface"
              }`}
            >
              <IconComp className="w-[18px] h-[18px]" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Add Property CTA */}
      <button
        onClick={() => setActiveTab("add")}
        className="btn-primary w-full mt-3 flex items-center justify-center gap-2 text-sm py-2.5"
      >
        <Plus className="w-4 h-4" />
        Add New Property
      </button>

      {/* Bottom */}
      <div className="border-t border-outline-variant pt-3 mt-3 space-y-0.5">
        <button
          onClick={() => window.open("mailto:support@staybuddy.com")}
          className="flex items-center gap-2.5 w-full text-left py-2.5 px-3 rounded-lg text-on-surface-variant hover:bg-surface-bright hover:text-on-surface transition-colors text-sm"
        >
          <HelpCircle className="w-[18px] h-[18px]" />
          Support
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 w-full text-left py-2.5 px-3 rounded-lg text-error hover:bg-red-50 transition-colors text-sm"
        >
          <LogOut className="w-[18px] h-[18px]" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <DashboardLayout sidebar={sidebar}>
      {activeTab === "overview"   && <DashboardOverview />}
      {activeTab === "properties" && <OwnerProperties onAddProperty={() => setActiveTab("add")} />}
      {activeTab === "add"        && <AddPropertyForm onSuccess={() => setActiveTab("properties")} />}
      {activeTab === "bookings"   && <Bookings />}
      {activeTab === "revenue"    && <Revenue />}
      {activeTab === "profile"    && <ProfilePage />}
      {activeTab === "settings"   && <Settings />}
    </DashboardLayout>
  );
}