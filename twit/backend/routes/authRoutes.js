import express from 'express';
import { signup, login, signout, getme } from '../controllers/authController.js';
import protectRoute from '../middleware/protectRoute.js';

const router = express.Router();

// ✅ FIXED: Correct path spelling
router.post('/signup', signup);

// ✅ Other routes
router.post('/login', login);
router.post('/signout', signout);

// ✅ FIXED: Added missing slash
router.get('/me', protectRoute, getme);

export default router;
