import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (!token) {
      return res.status(401).json('Unauthorized access - No token');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) {
      return res.status(401).json('Unauthorized access - Token invalid');
    }

    const user = await User.findOne({ _id: decoded.userId });
    if (!user) {
      return res.status(404).json('User not found');
    }

    req.user = user; // Attach user to request object
    next(); // Proceed to the next middleware or route handler

  } catch (error) {
    console.error(`Error in protectRoute middleware: ${error.message}`);
    res.status(401).json('Unauthorized access - Error verifying token');
  }
};

export default protectRoute;
