import jwt from 'jsonwebtoken';


const generateToken = (userId,res) => {
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: '30d' // Token valid for 30 days
    });

    res.cookie('jwt', token, {
        maxage: 30 * 24 * 60 * 60 * 1000, 
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development', 
        sameSite: 'strict'
    });
}
export default generateToken;