import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api.js";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("queuewise_user")); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("queuewise_token")));

  useEffect(() => {
    if (!localStorage.getItem("queuewise_token")) { setLoading(false); return; }
    api("/auth/me").then(({ user: current }) => {
      setUser(current);
      localStorage.setItem("queuewise_user", JSON.stringify(current));
    }).catch(() => {
      localStorage.removeItem("queuewise_token");
      localStorage.removeItem("queuewise_user");
      setUser(null);
    }).finally(() => setLoading(false));
  }, []);

  const signIn = async (credentials, endpoint = "login") => {
    const result = await api(`/auth/${endpoint}`, { method: "POST", body: credentials });
    localStorage.setItem("queuewise_token", result.token);
    localStorage.setItem("queuewise_user", JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  };
  const signOut = () => {
    localStorage.removeItem("queuewise_token");
    localStorage.removeItem("queuewise_user");
    setUser(null);
  };
  const updateUser = (nextUser) => {
    setUser(nextUser);
    localStorage.setItem("queuewise_user", JSON.stringify(nextUser));
  };
  const value = useMemo(() => ({ user, loading, signIn, signOut, updateUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
