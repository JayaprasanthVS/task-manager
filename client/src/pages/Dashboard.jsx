import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { LogOut, CheckSquare, Plus, Trash2, Calendar, Clock } from 'lucide-react';

// Dynamic API URL Setup: Reads from Render cloud environment variable, defaults to localhost for offline dev
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Dashboard = () => {
    const { user, logout, token } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('pending');
    const [error, setError] = useState('');

    // 1. Fetch user-specific tasks from backend on mount
    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await axios.get(`${API_URL}/api/tasks`);
                setTasks(response.data);
            } catch (err) {
                console.error("Error fetching tasks:", err);
            }
        };
        fetchTasks();
    }, []);

    // 2. Handle creating a new task
    const handleCreateTask = async (e) => {
        e.preventDefault();
        setError('');

        if (!title.trim()) {
            setError('Task title is required');
            return;
        }

        try {
            const response = await axios.post(`${API_URL}/api/tasks`, {
                title,
                description,
                status
            });

            setTasks([response.data, ...tasks]);
            setTitle('');
            setDescription('');
            setStatus('pending');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create task');
        }
    };

    // 3. Handle cycling a task's status dynamically
    const handleToggleStatus = async (taskId, currentStatus) => {
        const statusOrder = {
            'pending': 'in-progress',
            'in-progress': 'completed',
            'completed': 'pending'
        };

        const nextStatus = statusOrder[currentStatus];

        try {
            const response = await axios.put(`${API_URL}/api/tasks/${taskId}`, {
                status: nextStatus
            });

            // Sync UI state seamlessly
            setTasks(tasks.map(task => task._id === taskId ? response.data : task));
        } catch (err) {
            console.error("Failed to update task status:", err);
            alert("Error updating task status. Is your backend active?");
        }
    };

    // BONUS: Handle deleting a task completely
    const handleDeleteTask = async (taskId) => {
        if (!window.confirm("Are you sure you want to drop this objective?")) return;

        try {
            await axios.delete(`${API_URL}/api/tasks/${taskId}`);
            // Filter out the deleted task from screen instantly
            setTasks(tasks.filter(task => task._id !== taskId));
        } catch (err) {
            console.error("Failed to delete task:", err);
            alert("Error eliminating task entry.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            {/* Header Navigation Bar */}
            <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
                <div className="flex items-center gap-2 text-blue-500 font-bold text-xl">
                    <CheckSquare className="text-blue-400" />
                    <span className="tracking-tight">TaskManager</span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-slate-300 text-sm hidden sm:inline">
                        Welcome, <strong className="text-white">{user?.name}</strong>
                    </span>
                    <button 
                        onClick={logout}
                        className="flex items-center gap-2 bg-slate-800 hover:bg-red-500/20 hover:text-red-400 text-slate-300 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer"
                    >
                        <LogOut size={16} />
                        <span>Logout</span>
                    </button>
                </div>
            </header>

            {/* Main Application Layout Split */}
            <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* COLUMN 1: Task Creation Form Input */}
                <div className="lg:col-span-1">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-24">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-400">
                            <Plus size={20} /> Create New Objective
                        </h3>
                        
                        {error && <p className="text-red-400 text-xs bg-red-500/10 p-3 rounded-lg mb-4">{error}</p>}

                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <div>
                                <label className="block text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">Task Title</label>
                                <input 
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Design UI Layout"
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-4 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">Description</label>
                                <textarea 
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Add notes or specific requirements..."
                                    rows="3"
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-4 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm transition-all resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">Initial Status</label>
                                <select 
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:border-blue-500 text-sm transition-all"
                                >
                                    <option value="pending">Pending ⏳</option>
                                    <option value="in-progress">In Progress 🚀</option>
                                    <option value="completed">Completed ✅</option>
                                </select>
                            </div>

                            <button 
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-blue-500/10 mt-2 cursor-pointer"
                            >
                                Add Objective
                            </button>
                        </form>
                    </div>
                </div>

                {/* COLUMN 2 & 3: Interactive Live Task Stream Grid */}
                <div className="lg:col-span-2 space-y-6">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">Your Core Objectives</h2>
                        <p className="text-slate-400 text-sm mt-1">Manage, organize, and execute your live database entries.</p>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="p-12 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center text-center justify-center bg-slate-900/10">
                            <Clock size={36} className="text-slate-600 mb-2" />
                            <p className="text-slate-500 text-sm">No tasks assigned to your pipeline yet.</p>
                            <p className="text-slate-600 text-xs mt-1">Fill out the left form workspace to populate data.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {tasks.map((task) => (
                                <div 
                                    key={task._id} 
                                    className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all flex flex-col justify-between group"
                                >
                                    <div>
                                        <div className="flex justify-between items-start gap-4 mb-3">
                                            <h4 className="font-bold text-white tracking-tight text-base break-words max-w-[65%]">{task.title}</h4>
                                            
                                            {/* INTERACTIVE TOGGLE BUTTON */}
                                            <button 
                                                type="button"
                                                onClick={() => handleToggleStatus(task._id, task.status)}
                                                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0 cursor-pointer transition-all hover:scale-105 active:scale-95 select-none ${
                                                    task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20' :
                                                    task.status === 'in-progress' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20' :
                                                    'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
                                                }`}
                                                title="Click to cycle status"
                                            >
                                                {task.status === 'pending' ? '⏳ pending' : 
                                                 task.status === 'in-progress' ? '🚀 in-progress' : 
                                                 '✅ completed'}
                                            </button>
                                        </div>
                                        <p className="text-slate-400 text-sm line-clamp-3 mb-4 break-words">{task.description || "No description provided."}</p>
                                    </div>

                                    {/* CARD FOOTER: Date and Delete Action */}
                                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar size={14} />
                                            <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        
                                        {/* CLICKABLE DELETE ICON */}
                                        <button 
                                            type="button"
                                            onClick={() => handleDeleteTask(task._id)}
                                            className="text-slate-500 hover:text-red-400 p-1 rounded-md hover:bg-red-500/10 transition-all cursor-pointer opacity-80 group-hover:opacity-100"
                                            title="Delete Task"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;