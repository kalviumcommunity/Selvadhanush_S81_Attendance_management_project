import express from 'express';
import protectRoute from '../middleware/protectRoute.js';
import { createPost,
    deletePost,
    createComment,
    linkunlikePost,
    getallPosts,
    getlikedPosts,
    getFollowingPosts,
    getUserPost
} from '../controllers/postController.js'; 


const router = express.Router();

router.get('/all',protectRoute,getallPosts);
router.get('/likes/:id', protectRoute,getlikedPosts);
router.get('/following',protectRoute,getFollowingPosts);
router.get('/user/:username', protectRoute,getUserPost); // Assuming this is for getting posts by user ID
router.post('/create',protectRoute, createPost);
router.post('like/:id', protectRoute,linkunlikePost);
router.post('/comment/:id', protectRoute,createComment);
router.delete('/:id', protectRoute,deletePost); 

export default router;