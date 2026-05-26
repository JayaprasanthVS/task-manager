import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

// Create the empty context container
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // Check localStorage first so the user stays logged in even if they refresh the browser
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('taskUser');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => localStorage.getItem('taskToken') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            // Configure axios to automatically send our Bearer token with EVERY single backend request
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
        setLoading(false);
    }, [token]);

    // ==========================================
    // ACTION: Log In a User
    // ==========================================
    const login = async (email, password) => {
        try {
            // Adjust URL if you are using local mode or cloud mode backend
            const response = await axios.post('http://localhost:5000/api/auth/login', { email, password });
            
            setUser(response.data);
            setToken(response.data.token);

            // Save to browser memory so session persists
            localStorage.setItem('taskUser', JSON.stringify(response.data));
            localStorage.setItem('taskToken', response.data.token);
            
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Login failed. Please try again.' 
            };
        }
    };

    // ==========================================
    // ACTION: Log Out a User
    // ==========================================
    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('taskUser');
        localStorage.removeItem('taskToken');
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};