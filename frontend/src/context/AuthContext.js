import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("task_auth_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Fetch all users for assignments and profile switching
  const loadUsers = useCallback(async () => {
    try {
      const data = await authApi.getUsers();
      setUsers(data || []);
      // If no active user, auto-select the first user as active user
      if (!user && data && data.length > 0) {
        setUser(data[0]);
        localStorage.setItem("task_auth_user", JSON.stringify(data[0]));
      }
    } catch (err) {
      console.warn("Could not load users list:", err.message);
    } finally {
      setLoadingUsers(false);
    }
  }, [user]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    if (res.token) {
      localStorage.setItem("task_auth_token", res.token);
    }
    if (res.user) {
      setUser(res.user);
      localStorage.setItem("task_auth_user", JSON.stringify(res.user));
    }
    await loadUsers();
    return res;
  };

  const register = async (name, email, password, role) => {
    const res = await authApi.register({ name, email, password, role });
    await loadUsers();
    return res;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("task_auth_token");
    localStorage.removeItem("task_auth_user");
  };

  const switchActiveUser = (newUser) => {
    setUser(newUser);
    localStorage.setItem("task_auth_user", JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        loadingUsers,
        login,
        register,
        logout,
        switchActiveUser,
        refreshUsers: loadUsers
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
