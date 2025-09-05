import React, { createContext, useContext, useState, useEffect } from "react";
import { LoginResponse } from "@/lib/api";

interface AuthContextType {
  user: LoginResponse | null;
  hotelId: number | null;
  login: (userData: LoginResponse) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<LoginResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored auth data on app load
    const storedUser = localStorage.getItem("hotel_admin_user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing stored user data:", error);
        localStorage.removeItem("hotel_admin_user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = (userData: LoginResponse) => {
    setUser(userData);
    localStorage.setItem("hotel_admin_user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("hotel_admin_user");
  };

  const value = {
    user,
    hotelId: user?.hotelIDValue || null,
    login,
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};