import { useToast } from "./ToastContext";
import { errorText } from "../services/data";
import { useLive } from "../services/data";
import { createContext, useContext, useState } from "react";
import API from "../services/api";
import { useEffect } from "react";
function applyTheme(mode) {
  localStorage.setItem("stay-theme", mode);
  document.documentElement.dataset.theme = mode;
  window.dispatchEvent(new Event("stay-theme-change"));
}
const AuthContext = createContext();
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const toast = useToast();
  const [changingTheme, setChanging] = useState(false);
  useEffect(() => {
    if (!changingTheme && user?.theme) applyTheme(user.theme);
  }, [user?.theme, user?._id, changingTheme]);

  async function changeTheme(theme) {
    if (changingTheme) return;
    const previous = localStorage.getItem("stay-theme") || "system";
    applyTheme(theme);
    if (!user) return;
    setChanging(true);
    try {
      const { data } = await API.patch("/users/preferences", { theme });
      updateUser({ theme: data.data.theme });
    } catch (error) {
      applyTheme(previous);
      toast.error(errorText(error));
    } finally {
      setChanging(false);
    }
  }
  const online = useLive(user?._id);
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
    setUser((prev) => (prev && prev._id === user?._id ? { ...prev, ...data } : null));
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        online,
        loading,
        failed,
        retry: () => {
          setFailed(false);
          setLoading(true);
        },
        login,
        logout,
        updateUser,
        changeTheme,
        changingTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
