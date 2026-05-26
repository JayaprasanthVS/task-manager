const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') }); 

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const taskRoutes = require('./routes/taskRoutes'); // 1. Import task routes
const authRoutes = require('./routes/authRoutes');// 2.Import Auth Routes

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Cloud Connection
mongoose.connect(process.env.MONGO_URL || "")
    .then(() => console.log("🔥 Successfully connected to MongoDB Atlas Cloud Database!"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));

// 2. Link Task Routes
app.use('/api/tasks', taskRoutes);
app.use('/api/auth', authRoutes); // Map Auth entry point
// Test Route
app.get('/api/test', (req, res) => {
    res.json({ message: "Hello from the Task Manager Backend!" });
});

app.listen(PORT, () => {
    console.log(`Server is running smoothly on port ${PORT}`);
});