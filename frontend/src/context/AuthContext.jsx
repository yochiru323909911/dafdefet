import { createContext, useState, useEffect, useCallback } from "react";
import { loginRequest } from "../features/auth/auth.api.js";

// Create Auth Context
export const AuthContext = createContext(null);

// Auth Provider
export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("token");
    });

    // Login
    const login = async (credentials) => {
        const data = await loginRequest(credentials);

        setToken(data.token);
        setUser(data.user);

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        return data.user;
    };

    // Logout
    const logout = useCallback(() => {
        setUser(null);
        setToken(null);

        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }, []);

    // Handle expired or invalid token
    useEffect(() => {
        const handleUnauthorized = () => {
            logout();
        };

        window.addEventListener("auth:unauthorized", handleUnauthorized);

        return () => {
            window.removeEventListener("auth:unauthorized", handleUnauthorized);
        };
    }, [logout]);

    const value = {
        user,
        token,
        isAuthenticated: Boolean(token),
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
