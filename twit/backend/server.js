import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import cloudinary from 'cloudinary';

import connectDB from './db/connectiondb.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import postRoute from './routes/postRoutes.js';
import notificationRoute from './routes/notificationRoute.js';

// Initialize express app
const app = express();

// Load environment variables
dotenv.config();

// ✅ Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_Name,
  api_key: process.env.CLOUDINARY_API_key,
  api_secret: process.env.CLOUDINARY_API_secret_key,
});

// ✅ Middleware Setup
app.use(cors({
  origin: 'http://localhost:5173', // Update if your frontend runs on a different port
  credentials: true,               // To support cookies and auth headers
}));
app.use(express.json());           // To parse JSON bodies
app.use(cookieParser());           // To parse cookies

// ✅ Routes
app.use('/api/auth', authRoutes);
app.use('/api/auth/user', userRoutes);
app.use('/api/posts', postRoute);
app.use('/api/notifications', notificationRoute);

// ✅ Start server and connect to DB
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  connectDB(); 
});
