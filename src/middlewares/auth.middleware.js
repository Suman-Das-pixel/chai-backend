const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const userAuth = async(req,res,next)=> {
    try {
        const accessToken = req.cookies?.accessToken || req.header("Authorization")?.split(" ")[1];
        if(!accessToken){
            return res.status(401).json({
                success : false,
                message : "Unauthorized request !!"
            }); 
        }
        const decodedToken = jwt.verify(accessToken , process.env.ACCESS_TOKEN_SECRET); 
        const user = await User.findById(decodedToken._id).select("-password -refreshToken");
        if(!user){
            return res.status(401).json({
                success : false,
                message : "Invalid Access Token !!"
            });
        }
        req.user = user;
        next();
    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }  
}

module.exports = {userAuth};