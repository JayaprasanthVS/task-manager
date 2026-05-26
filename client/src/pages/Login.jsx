import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { LogIn, UserPlus, Mail, Lock, User, AlertCircle } from 'lucide-react';

// Dynamic API URL Setup: Reads from Render environment variables, falls back to localhost for development
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Login = () => {
    const { login } = useContext(AuthContext);
    
    // Auth Mode State: true = Registering, false = Logging In
    const [isRegistering, setIsRegistering] = useState(false);
    
    // Form States
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    // Status States
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(false);

    // Toggle between login and register views cleanly
    const toggleMode = () => {
        setIsRegistering(!isRegistering);
        setError('');
        setSuccessMessage('');
        setName('');
        setEmail('');
        setPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);

        if (isRegistering) {
            // ==========================================
            // FLOW: HANDLE USER REGISTRATION
            // ==========================================
            try {
                // FIXED: Replaced static local string with dynamic template literal path
                await axios.post(`${API_URL}/api/auth/register`, {
                    name,
                    email,
                    password
                });
                setSuccessMessage('Account created successfully! Switching to login...');
                setLoading(false);
                
                // Give the user a moment to see the success message, then flip to login mode automatically
                setTimeout(() => {
                    setIsRegistering(false);
                    setSuccessMessage('');
                }, 2000);

            } catch (err) {
                setLoading(false);
                setError(err.response?.data?.message || 'Registration failed. Try again.');
            }
        } else {
            // ==========================================
            // FLOW: HANDLE USER LOGIN
            // ==========================================
            const result = await login(email, password);
            setLoading(false);

            if (!result.success) {
                setError(result.message);
            }
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-950 px-4">
            <div className="w-full max-w-md bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 p-8 transition-all duration-300 hover:border-blue-500/30">
                
                {/* Header Icon & Title */}
                <div className="flex flex-col items-center mb-6">
                    <div className="p-3 bg-blue-500/10 rounded-full text-blue-400 mb-3">
                        {isRegistering ? <UserPlus size={30} /> : <LogIn size={30} />}
                    </div>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight">
                        {isRegistering ? 'Create Account' : 'Welcome Back'}
                    </h2>
                    <p className="text-slate-400 text-xs mt-1 text-center">
                        {isRegistering ? 'Sign up to launch your local objective workflow' : 'Sign in to manage your daily objectives'}
                    </p>
                </div>

                {/* Status Banners (Error or Success) */}
                {error && (
                    <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3.5 rounded-xl mb-4">
                        <AlertCircle size={16} className="shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
                
                {successMessage && (
                    <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs p-3.5 rounded-xl mb-4">
                        <AlertCircle size={16} className="shrink-0" />
                        <span>{successMessage}</span>
                    </div>
                )}

                {/* Form Input Interface */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Dynamic Field: Render Name ONLY if Registering */}
                    {isRegistering && (
                        <div>
                            <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                                <input 
                                    type="text" 
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm transition-all"
                                    placeholder="Jayaprasanth"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                            <input 
                                type="email" 
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm transition-all"
                                placeholder="name@example.com"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-slate-400 text-xs font-semibold mb-1.5 uppercase tracking-wider">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                            <input 
                                type="password" 
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button 
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-xl shadow-lg transition-all active:scale-[0.99] disabled:opacity-50 text-sm mt-2 cursor-pointer"
                    >
                        {loading ? 'Processing...' : isRegistering ? 'Sign Up' : 'Sign In'}
                    </button>
                </form>

                {/* Secondary Navigation Toggle Link */}
                <div className="mt-5 text-center border-t border-slate-800 pt-4">
                    <button 
                        type="button"
                        onClick={toggleMode}
                        className="text-xs text-slate-400 hover:text-blue-400 transition-all bg-transparent border-none cursor-pointer"
                    >
                        {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Create one here"}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default Login;