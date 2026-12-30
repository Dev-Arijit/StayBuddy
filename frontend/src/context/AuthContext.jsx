import { createContext, useContext, useState } from "react";
import API from "../services/api";
import { useEffect } from "react";
const AuthContext = createContext();
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem("token"));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!loading) return;
    let active = true;
    const token = localStorage.getItem("token");
    API.get("/auth/me", { timeout: 10000 })
      .then(({ data }) => {
        if (active && localStorage.getItem("token") === token) {
          setUser(data.data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active && localStorage.getItem("token") === token) {
          setFailed(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [loading]);
  function login(data, token) {
    localStorage.setItem("token", token);
    setLoading(false);
    setFailed(false);
    setUser(data);
  }
  function logout() {
    localStorage.removeItem("token");
    setLoading(false);
    setFailed(false);
    setUser(null);
  }
  useEffect(() => {
    function changed(e) {
      if (e.key === "token") window.location.reload();
    }
    window.addEventListener("storage", changed);
    window.addEventListener("session-expired", logout);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("session-expired", logout);
    };
  }, []);
  useEffect(() => {
    if (!user?._id) return;
    let seq = 0;
    const refresh = async ({ detail }) => {
      if (!["profile", "ready", "sync"].includes(detail)) return;
      const current = ++seq;
      try {
        const { data } = await API.get("/auth/me");
        if (seq === current) setUser((prev) => (prev?._id === data.data._id ? data.data : prev));
      } catch {
        /* Network recovery retries on reconnect. */
      }
    };
    window.addEventListener("stay-update", refresh);
    return () => {
      seq++;
      window.removeEventListener("stay-update", refresh);
    };
  }, [user?._id]);
  function updateUser(data) {
    setUser((prev) => (prev ? { ...prev, ...data } : null));
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        failed,
        retry: () => {
          setFailed(false);
          setLoading(true);
        },
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
