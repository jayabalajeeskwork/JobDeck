
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("jd_user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      localStorage.removeItem("jd_user");
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("jd_access");

    if (!token) {
      setLoading(false);
      return;
    }

    api.get("/auth/profile/")
      .then((response) => {
        const profile = response.data.user;
        setUser(profile);
        localStorage.setItem("jd_user", JSON.stringify(profile));
      })
      .catch(() => {
        localStorage.removeItem("jd_access");
        localStorage.removeItem("jd_refresh");
        localStorage.removeItem("jd_user");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (username, password) => {
    const response = await api.post("/auth/login/", {
      username,
      password,
    });

    const { access, refresh } = response.data.tokens;
    const loggedInUser = response.data.user;

    localStorage.setItem("jd_access", access);
    localStorage.setItem("jd_refresh", refresh);
    localStorage.setItem("jd_user", JSON.stringify(loggedInUser));

    setUser(loggedInUser);

    return loggedInUser;
  };

  const logout = () => {
    localStorage.removeItem("jd_access");
    localStorage.removeItem("jd_refresh");
    localStorage.removeItem("jd_user");
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};
