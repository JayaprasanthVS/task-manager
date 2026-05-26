const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');

// Load environment variables cleanly for both Local and Cloud environments
require('dotenv').config(); 

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware - Open up CORS permissions for deployment
// Middleware
app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://task-manager-dashboard-xp4s.onrender.com' // 👈 Allows your live frontend site through
    ],
    credentials: true
}));
app.use(express.json());

// MongoDB Cloud Connection
const mongoURI = process.env.MONGO_URL;

if (!mongoURI) {
    console.error("❌ CRITICAL ERROR: MONGO_URL environment variable is missing!");
}

mongoose.connect(mongoURI || "")
    .then(() => console.log("🔥 Successfully connected to MongoDB Atlas Cloud Database!"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));

// Route Mapping
app.use('/api/tasks', taskRoutes);
app.use('/api/auth', authRoutes);

// Base Deployment Test Route
app.get('/', (req, res) => {
    res.json({ message: "Task Manager Cloud API Engine is completely active!" });
});

app.listen(PORT, () => {
    console.log(`Server is running smoothly on port ${PORT}`);
});