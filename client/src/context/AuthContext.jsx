
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../lib/api";

import {
  connectNotificationSocket,
  disconnectNotificationSocket,
} from "../notificationSocket";

const AuthContext = createContext(null);

const getUserFromResponse = (response) => {
  return response.data?.data?.user || response.data?.user || null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const response = await api.get("/auth/me");
      const authenticatedUser = getUserFromResponse(response);

      setUser(authenticatedUser);

      if (authenticatedUser) {
        connectNotificationSocket();
      } else {
        disconnectNotificationSocket();
      }
    } catch (error) {
      setUser(null);
      disconnectNotificationSocket();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();

    return () => {
      disconnectNotificationSocket();
    };
  }, []);

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);

    const authenticatedUser = getUserFromResponse(response);

    setUser(authenticatedUser);

    if (authenticatedUser) {
      connectNotificationSocket();
    }

    return response.data;
  };

  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    const authenticatedUser = getUserFromResponse(response);

    setUser(authenticatedUser);

    if (authenticatedUser) {
      connectNotificationSocket();
    }

    return response.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
      disconnectNotificationSocket();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        checkAuth,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
