const validator = require("validator");
const {isImageURLValid} = require("../utils/validateImageURLFormat");

const validateUserRegisteredDetails = (req,res,next)=> {
    const {username , email , fullname , password} = req.body; 
    
    // check all fields are provided :
        if (!username || !email || !fullname || !password) {
            return res.status(400).json({
                success: false,
                message: "username , email , fullname , password must be required"
            });
        }
        // check for avatar image :
        if(!(req.files && Array.isArray(req.files.avatar) && req.files.avatar.length)){        
            return res.status(400).json({
                success : false,
                message : "Avatar image is required"
        });
    }

    const avatarImageLocalPath = req.files.avatar[0].path;
    if(!isImageURLValid(avatarImageLocalPath)){
        return res.status(400).json({
            success: false,
            message: "avatar must be a valid image URL extension(.jpg, .jpeg, .png, .webp, .gif)"
        });
    }
    // Check some fields are strings :
        if (
            typeof (username) !== "string" ||
            typeof (email) !== "string" ||
            typeof (fullname) !== "string" ||
            typeof (password) !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "username , email , fullname , password - must me string value"
            });
        }

    // Check blank spaces :
        if (
            !username.trim() ||
            !email.trim() ||
            !fullname.trim() ||
            !password.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "username , email , fullname , password  -Fields can't blank spaces"
            });
        }

    //  Check username format : Only letters, numbers and underscore allowed
        if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
            return res.status(400).json({
                success: false,
                message: "Username can contain only letters, numbers and underscores"
            });
        }

    // Check email format :
        if (!validator.isEmail(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format"
            });
        }

    // Check fullname format : Only letters and spaces allowed 
        if (!/^[a-zA-Z ]+$/.test(fullname.trim())) {
            return res.status(400).json({
                success: false,
                message: "Fullname can't contain numbers or special characters"
            });
        }

    // Check fullname length :
        if (fullname.trim().length <= 4) {
            return res.status(400).json({
                success: false,
                message: "Fullname must be greater than 4 characters"
            });
        }
    
    
    // Check password strength :
        if (!validator.isStrongPassword(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must be strong"
            });
        }    

    // check for coverImage :        
    if((req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length)){
        const coverImageLocalPath  = req.files.coverImage[0].path;
            if (!isImageURLValid(coverImageLocalPath)) {
                return res.status(400).json({
                    success: false,
                    message: "coverImage must be a valid image URL extension(.jpg, .jpeg, .png, .webp, .gif)"
                });
            }       
        req.coverImageLocalPath = coverImageLocalPath;    
    }    

    // validation successfull :
    next();

}

const validateProfileImage = (req,res, next)=> {
    
    const imageLocalPath = req.file?.path;
    
    if(!imageLocalPath){
        return res.status(400).json({
            success : false,
            message : "image file is required"
        });
    }

    if(!(isImageURLValid(imageLocalPath))){
        return res.status(400).json({
            success :  false,
            message: "image must be a valid image URL extension(.jpg, .jpeg, .png, .webp, .gif)"
        });
    }
    next();
}

const validateVideoDetails = (req,res,next)=> {}
module.exports = {validateUserRegisteredDetails , validateProfileImage};