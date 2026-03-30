import { useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "../hooks/useAuth";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [role, setRole] = useState(localStorage.getItem("role"));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const login = async (email, password) => {
        try {
            const response = await axios.post("http://localhost:3000/api/auth/login", { email, password });
            setToken(response.data.token);
            setRole(response.data.role);
            localStorage.setItem("token", response.data.token);
            localStorage.setItem("role", response.data.role);
            if (response.data.user) setUser(response.data.user);
            return response.data;
        } catch (error) {
            setError(error.response.data.message);
            throw error;
        }
    };

    const logout = () => {
        setToken(null);
        setRole(null);
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        setUser(null);
    };

    const register = async (userData) => {
        try {
            const response = await axios.post("http://localhost:3000/api/auth/register", userData);
            console.log(response.data);
            setToken(response.data.token);
            if (response.data.role) {
                setRole(response.data.role);
                localStorage.setItem("role", response.data.role);
            }
            localStorage.setItem("token", response.data.token);
            if (response.data.user) setUser(response.data.user);
        } catch (error) {
            setError(error.response.data.message);
            throw error;
        }
    };

    const loadUser = async () => {
        try {
            const response = await axios.get("http://localhost:3000/api/auth/me", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setUser(response.data.user || response.data);
            if (response.data.user?.role) {
                setRole(response.data.user.role);
                localStorage.setItem("role", response.data.user.role);
            }
        } catch (error) {
            setError(error.response.data.message);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            loadUser();
        } else {
            setLoading(false);
        }
    }, [token]);

    return (
        <AuthContext.Provider value={{ user, token, role, error, setError, login, logout, register, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

