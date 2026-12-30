import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/BackToTop";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Listings from "./pages/Listings";
import PropertyDetails from "./pages/PropertyDetails";
import NotFound from "./pages/NotFound";
import Info from "./pages/Info";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AIChatbot from "./components/AIChatbot";
const Dashboard = lazy(() => import("./pages/Dashboard"));
function Protected({ children }) {
  const { user, loading, failed, retry, logout } = useAuth();
  const { pathname, search, hash } = useLocation();
  if (loading)
    return (
      <div className="empty" role="status">
        Restoring your session…
      </div>
    );
  if (failed)
    return (
      <div className="empty" role="alert">
        <h2>We couldn’t reach your account</h2>
        <button className="btn" onClick={retry}>
          Try again
        </button>
        <button className="link" onClick={logout}>
          Sign in again
        </button>
      </div>
    );
  return user ? (
    children
  ) : (
    <Navigate replace to="/login" state={{ from: pathname + search + hash }} />
  );
}
function AppContent() {
  const { pathname } = useLocation(),
    { user } = useAuth();
  const portal = /^\/(dashboard|owner|student)(\/|$)/.test(pathname);
  const auth = /^\/(login|signup|register|forgot-password|reset-password)(\/|$)/.test(pathname);
  return (
    <>
      <ScrollToTop />
      <Navbar portal={portal} auth={auth} />
      <main id="content">
        <Suspense fallback={<div className="skeleton" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            {["/properties", "/listings"].map((p) => (
              <Route key={p} path={p} element={<Listings />} />
            ))}
            <Route path="/property/:id" element={<PropertyDetails />} />
            <Route
              path="/property/:id/book"
              element={
                <Protected>
                  <PropertyDetails booking />
                </Protected>
              }
            />
            {[
              "/dashboard/*",
              "/student-dashboard",
              "/owner-dashboard",
              "/student/*",
              "/owner/*",
            ].map((p) => (
              <Route
                key={p}
                path={p}
                element={
                  <Protected>
                    <Dashboard />
                  </Protected>
                }
              />
            ))}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/signup/:role?" element={<Register />} />
            {[
              "about",
              "how-it-works",
              "owners",
              "contact",
              "faq",
              "help",
              "terms",
              "privacy",
              "forgot-password",
              "reset-password",
            ].map((p) => (
              <Route key={p} path={p} element={<Info page={p} />} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!portal && !auth && <Footer />}
      <BackToTop />
      {!auth && <AIChatbot key={user?._id} />}
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
