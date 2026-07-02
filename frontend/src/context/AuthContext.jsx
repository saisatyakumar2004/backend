import { createContext, useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import * as authService from "../services/authService";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await authService.fetchProfile();
      setUser(res.data.user);
    } catch (err) {
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const login = async (credentials) => {
    const res = await authService.loginUser(credentials);
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    toast.success(res.message || "Login successful");
    return res;
  };

  const register = async (payload) => {
    const res = await authService.registerUser(payload);
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    toast.success(res.message || "Registration successful");
    return res;
  };

  const logout = async () => {
    try {
      await authService.logoutUser();
    } catch (err) {
      // proceed with client-side logout even if the request fails
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      toast.success("Logged out");
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
