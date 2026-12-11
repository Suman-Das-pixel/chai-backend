const User = require("../models/user.model.js");
const {uploadFileOnCloudinary} = require("../utils/cloudinary.js");

const userRegister = async (req,res)=> {
    
    const {username , email , password , fullname} = req.body;

    const avatarLocalPath = req.files.avatar[0].path;
    const coverImageLocalPath = req.coverImageLocalPath;  

    let coverImage;

    try {
        const avatarImage = await uploadFileOnCloudinary(avatarLocalPath);
        if(!avatarImage){
            return res.status(500).json({
            success : false,
            message : "something wen't wrong while upload the avatar image"
            });
        }
    
        if(coverImageLocalPath){
            coverImage = await uploadFileOnCloudinary(coverImageLocalPath);
            if(!coverImage){
               return res.status(500).json({
                success : false,
                message : "something wen't wrong while upload the cover image"
                }); 
            }
        }
    
        const existedUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if(existedUser){
            return res.status(409).json({
                success : false,
                message : "user with username or email alreeady exist"
            });
        }
        const user = await User.create({
            username,
            email,
            fullname,
            avatar : avatarImage.url,
            coverImage : coverImage?.url || null,
            password
        });
        const createdUser = await User.findById(user._id).select(
            "-password -refreshToken"
        )

        if(!createdUser){
            return res.status(500).json({
                success : false,
                message : "something wen't wrong while registerd the user"
            });
        }
        return res.status(201).json({
            success : true,
            message : "user regsitered successfully",
            user : createdUser
        });

    } catch (err) {
        res.status(500).json({
            success :  false,
            message : err.message 
        });
    }
    
}

module.exports = {userRegister};