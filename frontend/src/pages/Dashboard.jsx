import { Inbox, Alerts } from "../components/Community";

import { useLocation, Navigate, Routes, Route } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ownerRoutes from "./OwnerDashboard";
import studentRoutes from "./StudentDashboard";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import Profile from "../components/dashboard/ProfilePage";
import Settings from "../components/dashboard/Settings";
import Bookings from "../components/dashboard/Bookings";
import NotFound from "./NotFound";
export default function Dashboard() {
  const {
      user: { role },
    } = useAuth(),
    { pathname, search } = useLocation();
  const owner = role === "owner";
  if (
    [
      "/student-dashboard",
      "/owner-dashboard",
      "/" + role + "/dashboard",
      "/" + role + "/",
    ].includes(pathname)
  )
    return <Navigate replace to={"/" + role + search} />;
  if (pathname.startsWith("/dashboard")) {
    const params = new URLSearchParams(search);
    const tab = params.get("tab") || pathname.split("/")[2];
    params.delete("tab");
    const map = {
      overview: "",
      dashboard: "",
      wishlist: "saved",
      requests: "bookings",
      add: "properties/add",
      availability: "analytics",
      revenue: "analytics",
    };
    const page = Object.hasOwn(map, tab) ? map[tab] : tab;
    return (
      <Navigate
        replace
        to={{ pathname: "/" + role + (page ? "/" + page : ""), search: params.toString() }}
      />
    );
  }
  if (!pathname.startsWith("/" + role)) return <Navigate to={"/" + role} replace />;
  return (
    <DashboardLayout owner={owner}>
      <Routes>
        <Route path="profile/:mode?" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route path="bookings/:id?" element={<Bookings owner={owner} />} />
        <Route path="notifications" element={<Alerts />} />
        <Route path="messages/:thread?" element={<Inbox />} />
        {owner && (
          <>
            <Route
              path="availability"
              element={<Navigate replace to={"/owner/analytics" + search} />}
            />
            <Route path="confirmed" element={<Bookings owner confirmed />} />
          </>
        )}
        {owner ? ownerRoutes() : studentRoutes()}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </DashboardLayout>
  );
}
