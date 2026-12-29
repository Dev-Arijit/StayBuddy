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
        <h2 className="text-base font-bold text-white tracking-tight">Management</h2>
        <p className="text-[10px] text-white/40 mt-0.5 uppercase tracking-wider font-mono">StayBuddy Admin</p>
      </div>

      <nav className="flex-1 space-y-0.5">
        {navItems.map((item) => {
          const IconComp = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`flex items-center gap-2.5 w-full text-left py-2.5 px-3 rounded-md transition-colors text-sm ${
                activeTab === item.key
                  ? "bg-white/[0.08] text-brass-light font-medium"
                  : "text-white/60 hover:bg-white/[0.05] hover:text-white"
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
        className="w-full mt-3 flex items-center justify-center gap-2 text-sm py-2.5 bg-stamp hover:bg-stamp-deep text-white rounded-md font-semibold transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add New Property
      </button>

      {/* Bottom */}
      <div className="border-t border-white/[0.08] pt-3 mt-3 space-y-0.5">
        <button
          onClick={() => window.open("mailto:support@staybuddy.com")}
          className="flex items-center gap-2.5 w-full text-left py-2.5 px-3 rounded-md text-white/50 hover:bg-white/[0.05] hover:text-white transition-colors text-sm"
        >
          <HelpCircle className="w-[18px] h-[18px]" />
          Support
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 w-full text-left py-2.5 px-3 rounded-md text-stamp/80 hover:bg-stamp/10 hover:text-stamp transition-colors text-sm"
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