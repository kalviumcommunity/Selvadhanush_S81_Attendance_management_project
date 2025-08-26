import User from '../models/User.js';
import cloudinary from 'cloudinary';
import Post from '../models/postModels.js';
import Notification from '../models/notificationModel.js'; 

export const createPost = async (req, res) => {
  try {
    const { text } = req.body;
    let { img } = req.body;
    const userId = req.user._id.toString();
    const user = await User.findOne({ _id: userId });
    if (!user) {
      return res.status(404).json('User not found');
    }

    if (!text && !img) {
      return res.status(400).json('Post must have text or an image');
    }
    if(img){
        const uploadedImage = await cloudinary.uploader.upload(img);
        img = uploadedImage.secure_url;
    }
    const newPost = new Post({
      user: userId,
      text,
      img,
      likes: [],
      comments: []
    });
    await newPost.save();
    res.status(201).json(newPost);


  } catch (error) {
    console.error(`Error creating post: ${error.message}`);
    return res.status(500).json('Internal Server Error');
  }
}

export const deletePost = async (req, res) => {
  try {
    const {id}=req.params;
    const post = await Post.findById({_id:id})
    if(!post) {
      return res.status(404).json('Post not found');
    }
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json('You are not authorized to delete this post');
    } 
    if (post.img) {
      const publicId = post.img.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(publicId);
    }
    await Post.findByIdAndDelete({_id:id});
    res.status(200).json('Post deleted successfully');

  } catch (error) {
    console.error(`Error deleting post: ${error.message}`);
    return res.status(500).json('Internal Server Error');
  }
}

export const createComment = async (req, res) => {
  try {
    const {text} = req.body;
    const postId = req.params.id;
    const userId = req.user._id;
    if (!text) {
      return res.status(400).json('Comment text is required');
    }
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json('Post not found');
    }
    const comment={
            user: userId,
            text
        };
    post.comments.push(comment);
    await post.save();
    res.status(201).json(post);
  } catch (error) {
    console.error(`Error creating comment: ${error.message}`);
    return res.status(500).json('Internal Server Error');
  }
}



export const linkunlikePost = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: postId } = req.params;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json('Post not found');
    }

    const userLikedPost = post.likes.includes(userId.toString());

    const postOwner = await User.findById(post.user);
    if (!postOwner) {
      return res.status(404).json('Post owner not found');
    }

    if (userLikedPost) {
      // Unlike
      post.likes.pull(userId);
      postOwner.likedPosts.pull(postId);
      await post.save();
      await postOwner.save();
      return res.status(200).json('Post unliked successfully');
    } else {
      // Like
      post.likes.push(userId);
      postOwner.likedPosts.push(postId);
      await post.save();
      await postOwner.save();

      const newNotification = new Notification({
        type: 'like',
        from: userId,
        to: post.user,
        post: postId,
      });
      await newNotification.save();

      return res.status(200).json('Post liked successfully');
    }
  } catch (error) {
    console.error(`Error liking/unliking post: ${error.message}`);
    return res.status(500).json('Internal Server Error');
  }
};


export const getallPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).populate({path:"user",select:"-password"}).populate({path:"comments.user",select:["-password","-email","-followers","-following","-bio","-link"]});
    if(posts.length === 0) {
      return res.status(404).json([]);
    }
    res.status(200).json(posts);
  } catch (error) {
    console.error(`Error fetching all posts: ${error.message}`);
    return res.status(500).json('Internal Server Error');
  }
}

export const getlikedPosts = async (req, res) => {
  try {
    const userId = req.params.id;
    const user=await User.findById({_id:userId})
    if (!user) {
      return res.status(404).json('User not found');
    }
    const likedPosts = await Post.find({_id: { $in: user.likedPosts } })
        .populate({ path: 'user', select: '-password' })
        .populate({ path: 'comments.user', select: ['-password', '-email', '-followers', '-following', '-bio', '-link'] });
    res.status(200).json(likedPosts);
  } catch (error) {
    console.error(`Error fetching liked posts: ${error.message}`);
    return res.status(500).json('Internal Server Error');
  }
}

export const getFollowingPosts = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json('User not found');
    }
    const following = user.following;
    if (following.length === 0) {
      return res.status(404).json('No following users found');
    }
    const feedPost=await Post.find({ user: { $in: user.following } })
        .populate({ path: 'user', select: '-password' })
        .populate({ path: 'comments.user', select: '-password'  })
        .sort({ createdAt: -1 });
    res.status(200).json(feedPost);
  } catch (error) {
    console.error(`Error fetching following posts: ${error.message}`);
    return res.status(500).json('Internal Server Error');
  }
}

export const getUserPost = async (req, res) => {
  try {
    const username = req.params.username;
    const user = await User.find ({ username });
    if (!user) {
      return res.status(404).json('User not found');
    } 
    const posts = await Post.find({ user: user[0]._id })
        .populate({ path: 'user', select: '-password' })
        .populate({ path: 'comments.user', select: '-password' })
        .sort({ createdAt: -1 }); 
    if (posts.length === 0) {
      return res.status(404).json('No posts found for this user');
    } 
    res.status(200).json(posts);
  } catch (error) { 
    console.error(`Error fetching user posts: ${error.message}`);
    return res.status(500).json('Internal Server Error');
  }
}
 