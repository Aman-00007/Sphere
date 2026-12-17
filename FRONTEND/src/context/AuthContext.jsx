import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem("sphere_token"));
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem("sphere_user");
        return saved ? JSON.parse(saved) : null;
    });

    const login = (newToken, userData) => {
        localStorage.setItem("sphere_token", newToken);
        localStorage.setItem("sphere_user", JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
    };

    const updateUser = (updatedData) => {
        const merged = { ...user, ...updatedData };
        localStorage.setItem("sphere_user", JSON.stringify(merged));
        setUser(merged);
    };

    const logout = () => {
        localStorage.removeItem("sphere_token");
        localStorage.removeItem("sphere_user");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ token, user, login, updateUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);