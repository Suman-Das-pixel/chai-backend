const validator = require("validator");
const {isImageURLValid , isVideoURLValid} = require("../utils/validateURLFormat");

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
                message: "fields must me string value"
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
                message: "Fields can't blank spaces"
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
    
        // check the length of password :
        if(password.length<8){
            return res.status(400).json({
                success: false,
                message: "Password must be minimum 8 characters"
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

const validateVideoDetails = (req,res,next)=> {

    const { title , description } = req.body;
    if(
        !title ||
        !description ||
        !(req.files && Array.isArray(req.files.video) && req.files.video.length) ||
        !(req.files && Array.isArray(req.files.thumbnail) && req.files.thumbnail.length)
    ){
        return res.status(400).json({
            success : false,
            message : "All fields must be required"
        });
    }

    if (
        typeof (title) !== "string" ||
        typeof (description) !== "string"
    ) {
        return res.status(400).json({
            success: false,
            message: "fields must me string value"
        });
    }

    if (
        !title.trim() ||
        !description.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Fields can't blank spaces"
        });
    }

    const videoFileLocalPath = req.files.video[0].path;

    if (!isVideoURLValid(videoFileLocalPath)) {
        return res.status(400).json({
            success: false,
            message: "video fle must be a valid URL extension(.mp4 , . mkv , .mov  , .avi , .webm , .flv , .wmv , .m4v)"
        });
    } 

    const thumbnailFileLocalPath = req.files.thumbnail[0].path;
    if (!isImageURLValid(thumbnailFileLocalPath)) {
        return res.status(400).json({
            success: false,
            message: "thumbnail must be a valid image URL extension(.jpg, .jpeg, .png, .webp, .gif)"
        });
    }
    next();
}

const validateContent = (req,res,next) => {
    const {content} = req.body;
    if(!content){
        return res.status(400).json({
            success : false,
            message : "content must be required"
        });
    }
    if(typeof(content) !== "string"){
        return res.status(400).json({
            success : false,
            message : "content must be string value"
        });
    }
    if(!content.trim()){
        return res.status(400).json({
            success : false,
            message : "content doesn't contain empty spaces"
        });
    }
    next();
}

const checkWhichFieldIsUpdatedForVideos = (req,res,next) => {
    
    const updatedFields = [
        ...(Object.keys(req.body).filter(
            (field) => (typeof (req.body[field]) === "string" &&
            req.body[field].trim() !== "")
        )),

        ...(req.file ? ["thumbnail"] : [])
    ];

    if(!updatedFields.length){
        return res.status(400).json({
            success : false,
            message : "At least one field fill up mandetory"
        });
    }

    req.updatedFields = updatedFields;
    next();

}

const validatePlaylistDetails = (req,res,next) => {
                
        const validFields = {};
        const error = [];
        
        for(let field in req.body){
            if(typeof(field === "string")){
                if(req.body[field].trim()){
                    validFields[field] = req.body[field].trim();
                }
            }
            else{
                error.push(`"${field}" must be a string value`);
            }
        }
        
        if(error.length){
            return res.status(400).json({
                success : false,
                message : error
            });
        }
        if((Object.keys(validFields).length !== 2)){
            return res.status(400).json({
                success : false,
                message : "All fields fill up mandetory"
            });
        }
        next();
}
module.exports = {
    validateUserRegisteredDetails , 
    validateProfileImage , 
    validateVideoDetails , 
    validateContent,
    checkWhichFieldIsUpdatedForVideos , 
    validatePlaylistDetails ,
};