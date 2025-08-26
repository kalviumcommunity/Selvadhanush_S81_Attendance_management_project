import express from 'express';
import protectRoute from '../middleware/protectRoute.js';
import { getProfile, followunFollowUser,getsuggestedUsers } from '../controllers/userController.js';
// Importing the necessary controllers and middleware 
const router = express.Router();

router.get('/profile/:username', protectRoute,getProfile);
router.post('/follow/:id', protectRoute,followunFollowUser);
router.get('/suggested',protectRoute,getsuggestedUsers); 

export default router;