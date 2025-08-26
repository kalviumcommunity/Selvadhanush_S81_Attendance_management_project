import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import generateToken from '../utils/generateToken.js';

export const signup = async (req, res) => {
  try {
    console.log("Incoming signup data:", req.body); // ✅ This is safe here

    const { username, fullName, email, password } = req.body;

    if (!username || !fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Add your signup logic here...

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};


export const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        console.log("Incoming login request:", req.body); 
        const user = await User.findOne({ username });
        const isPasswordMatch = user && (await bcrypt.compare(password, user?.password || ""));

        if (!user || !isPasswordMatch) {
            return res.status(400).json('Invalid username or password');
        }

        generateToken(user._id, res);
        res.status(200).json({
            _id: user._id,
            username: user.username,
            fullName: user.fullName,
            email: user.email,
            profileImg: user.profileImg,
            coverImg: user.coverImg,
            bio: user.bio,
            followers: user.followers,
            following: user.following
        });
    } catch (error) {
        console.error(`Error during login: ${error.message}`);
        res.status(500).json('Internal Server Error');
    }
};

export const signout = (req, res) => {
    try {
        res.cookie('jwt', "", { maxAge: 0 });
        res.status(200).json('Signout successful');
    } catch (error) {
        console.error(`Error during signout: ${error.message}`);
        res.status(500).json('Internal Server Error');
    }
};

export const getme =async (req,res) => {
    try{
        const user = await User.findById(req.user._id).select('-password');

        res.status(200).json(user);
        
        }catch(error) {
        console.error(`Error fetching user: ${error.message}`);
        res.status(500).json('Internal Server Error');
};
}