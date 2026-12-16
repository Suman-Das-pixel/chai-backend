const User = require("../models/user.model.js");
const Subscription = require("../models/subscription.model.js");
const Video = require("../models/video.model.js");
const History = require("../models/history.model.js");
const {uploadFileOnCloudinary} = require("../utils/cloudinary.js");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const { default: mongoose, Schema } = require("mongoose");

const generateAccessAndRefreshToken = async (user)=> {
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken(); 
    return { accessToken , refreshToken};
}

const options = {
    httpOnly : true,
    secure : true 
};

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
                message : "user with username or email already exist"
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

const userLogin = async(req,res) => {
    try {
        const {username , email , password} = req.body;
        const user = await User.findOne({
            $or : [
                { username } , { email }
            ]
        });
        if(!user){
            return res.status(404).json({
                success : false,
                message : "user doesn't exist !!"
            });
        }
        const isPasswordValid = await user.isPasswordMatch(password);
        if(!isPasswordValid){
            return res.status(400).json({
                success : false,
                message : "Invalid credentials"
            });
        }
        

        const {accessToken , refreshToken} = await generateAccessAndRefreshToken(user);
        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave : false});

        const loggedInUser = await User.findById(user._id).select("-password -refreshToken");
        
        res
        .status(200)
        .cookie("accessToken" , accessToken , options)
        .cookie("refreshToken" , refreshToken , options)
        .json({
            success : true,
            message : "User Logged In Successfully",
            user : loggedInUser,
            accessToken,
            refreshToken
        });
    } catch (err) {
        res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const userLogout = async (req,res) => {
    try {
        
        await User.findByIdAndUpdate(req.user._id ,
            {
                $set : {
                    refreshToken : undefined
                }
            },
            {
                new : true
            }
        ); 

        res
        .status(200)
        .clearCookie("accessToken" , options)
        .clearCookie("refreshToken" , options)
        .json({
            success : true,
            message : "User Logged out Successfully"
        });

    } catch (err) {
        return res.status(500).json({
            success :  false,
            message : err.message
        });
    }
}

const refreshAccessToken = async (req,res) => {
    try {
        const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
        if(!incomingRefreshToken){
            return res.status(401).json({
                success :  false,
                mesage : "Unauthorized request"
            });
        }
        const decodedToken = jwt.verify(incomingRefreshToken , process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodedToken._id);
        if(!user){
            return res.status(401).json({
                success :  false,
                message : "Invalid refresh token"
            });
        }
 
        const { accessToken , refreshToken } = await generateAccessAndRefreshToken(user);
        
        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave :  false});
        
        res
        .status(200)
        .cookie("accessToken" , accessToken , options)
        .cookie("refreshToken" , refreshToken , options)
        .json({
            success : true,
            message : "New Access Token & Refresh Token",
            accessToken,
            refreshToken
        });

    } catch (err) {
        res.status(500).json({
            success :  false,
            message : err.message
        });    
    }
}

const changeCurrentPassword = async (req,res)=> {

   try {

     const {oldPassword , newPassword , confirmPassword}  = req.body;
     const user = req.user;
     const isOldPasswordMatch = await user.isPasswordMatch(oldPassword);
     
     // checl old password :
    if(!isOldPasswordMatch){
        return res.status(400).json({
            success : false,
            message : "old password is wrong !!"
        });
    }

    // check the length of the password :
    if(!(newPassword.length>=8)){
        return res.status(400).json({
            success : false,
            message : "new password must be 8 characters"
        }); 
    }

    // check the password is strong or not :
    if(!validator.isStrongPassword(newPassword)){
        return res.status(400).json({
            success : false,
            message : "new password must be strong"
        });
    }

    // compare new password and confirm password :
    if(newPassword !== confirmPassword){
        return res.status(400).json({
            success : false,
            message : "new password and confirm password must be same"
        });
    }

    // update the password
    user.password = newPassword;
    await user.save({validateBeforeSave :  false});
    
    
    return res.status(200).json({
        success : true,
        message : "password updated successfully"
    });

   } catch (err) {
        return res.status(500).json({
            success : true,
            message : err.message
        });
   }
}

const getCurrentUser = (req,res)=> {
    
    const currentUser = req.user;
    
    return res.status(200).json({
        success : true,
        message : "current user fetch successfully",
        currentUser
    });
}

const updateAvatarImage = async(req,res)=> {
    
    try {
        const avatarImageLocalPath = req.file.path;
        const avatar = await uploadFileOnCloudinary(avatarImageLocalPath);
        if(!avatar){
            return res.status(400).json({
                success : false,
                message : "something wen't wrong while update the avatar image"
            });
        }
       const updatedProfile =  await User.findByIdAndUpdate(req.user_id , 
            {
                $set : {
                    avatar : avatar.url
                }
            },
            {
                new : true
            }
        ).select("-password -refreshToken");
        return res.status(200).json({
            success : false,
            message : "avtar image updated successfully",
            updatedProfile
        });
    } catch (err) {
        res.status(500).json({
            success : false,
            message : err.message  
        });
    }
}


const updateCoverImage = async(req,res)=> {
    
    try {
        const coverImageLocalPath = req.file.path;
        const coverImage = await uploadFileOnCloudinary(coverImageLocalPath);
        if(!coverImage){
            return res.status(400).json({
                success : false,
                message : "something wen't wrong while update the cover image"
            });
        }
       const updatedProfile =  await User.findByIdAndUpdate(req.user_id , 
            {
                $set : {
                    coverImage : coverImage.url
                }
            },
            {
                new : true
            }
        ).select("-password -refreshToken");
        return res.status(200).json({
            success : false,
            message : "cover image updated successfully",
            updatedProfile
        });
    } catch (err) {
        res.status(500).json({
            success : false,
            message : err.message  
        });
    }
}

const getChannelProfile = async(req,res)=> {
    try {
        const {username} = req.params;

        const channel = await User.findOne({username}).select("-email -password - refreshToken");
        if(!channel){
            return res.status(404).json({
                success :  false,
                message : "channel doesn't exist"
            });
        }
    const result = await Subscription.aggregate([{
        $facet: {
            subscriberCount: [
                {
                    $match: {
                        channel: new mongoose.Types.ObjectId(channel._id)
                    }
                },
                {
                    $count: "subscriber"
                }
            ],

            subscribedCount: [
                {
                    $match: {
                        subscriber: new mongoose.Types.ObjectId(channel._id)
                    }
                },
                {
                    $count: "subscribed"
                }
            ],

            isSubscribed: [
                {
                    $match: {
                        channel: new mongoose.Types.ObjectId(channel._id),
                        subscriber: new mongoose.Types.ObjectId(req.user._id)
                    }
                },
                {
                    $limit: 1
                }
            ]
        }
    },
    {
        $addFields: {
            isSubscribed: {
                $gt: [
                    { $size: "$isSubscribed" },
                    0
                ]
            }
        }
    }
    ]);

    const subscriber = result[0].subscriberCount[0].subscriber;
    const subscribed = result[0].subscribedCount[0].subscribed;
    const isSubscribed = result[0].isSubscribed;

    channel.subscriberCount = subscriber;
    channel.subscribedCount = subscribed;
    channel.isLoggedInUserSubscribed = isSubscribed;
    
    return res.status(200).json({
        success :  true,
        message : "channel fetched sucessfully",
        channelDetails : channel
    });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
};


const getVideo = async (req,res) => {

    try {
        const {videoID} = req.params;
        const video = await Video.findById(videoID);
        if(!video){
            return res.status(404).json({
                success :  false,
                message : "video doesn't exist"
            });
        } 

        res.status(200).json({
            success : true,
            message : "video fetched successfully",
            video
        });

        const history = new History({
            user : req.user._id,
            video : videoID
        });
        
        await history.save();
        return;
    } catch (err) {
        return res.status(500).json({
            success :  false,
            message : err.message
        });
    }
}


const getHistory = async(req,res)=> {
    try {
       const allShowedVideos = await History.find({user : req.user._id});
       if(!allShowedVideos.length){
            return res.status(200).json({
                success :  false,
                message : "History is empty"
            });
       }
       const allShowedVideosId = allShowedVideos.map( (videoDetails) => (videoDetails.video));
       await User.findByIdAndUpdate(req.user._id , {
            $set : {
                watchHistory : allShowedVideosId 
            }
       });


      const historyDetails =  await User.aggregate([
            {
                $match : {
                    _id : new Schema.Types.ObjectId(req.user._id)
                }
            },
            {
                $unwind : "$watchHistory"
            },
            {
                $lookup: {
                    from: "videos",
                    localField: "watchHistory",
                    foreignField: "_id",
                    as: "videoDetails",
                    pipeline : [
                        {
                            $lookup : {
                                from : "users",
                                localField : "owner",
                                foreignField : "_id",
                                as : "owner",
                                pipeline : [
                                    {
                                        $project : {
                                           fullname : 1,
                                           username : 1 
                                        }
                                    }
                                ]
                            }
                        },
                        {
                            $addFields :{
                                owner : {
                                    $first : "$owner",
                                    $last : "$owner"
                                }
                            }
                        }
                    ]
                }
            },
            {
                $unwind: "$videoDetails"
            }
       ]);

       return res.status(200).json({
            success :  true,
            message : "History fetched successfully",
            history : historyDetails
       });

    } catch (err) {
        return res.status(500).json({
            success :  false,
            message : err.message
        });   
    }
}

const postVideo = async(req,res)=> {
    
    try {
        const { title , description } = req.body;
        const videoFileLocalPath = req.files.video[0].path;
        const thumbnailFileLocalPath = req.files.thumbnail[0].path; 
        
        const video = await uploadFileOnCloudinary(videoFileLocalPath);
        if(!video){
            return res.status(500).json({
                success : false,
                message : "something wen't wrong while upload the video"
            });
        }

        const thumbnail = await uploadFileOnCloudinary(thumbnailFileLocalPath);
        if(!thumbnail){
            return res.status(500).json({
                success : false,
                message : "something wen't wrong while upload the thumbnail"
            });
        }

        const videoDetails = new Video({
            videoFile : video.url,
            thumbnail : thumbnail.url,
            title,
            description,
            owner : req.user._id,
            isPublished : true 
        });
        await videoDetails.save();
        return res.status(200).json({
            success : false,
            message : "video post successfully"
        });
    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
};

module.exports = {
    userRegister , 
    userLogin , 
    userLogout , 
    refreshAccessToken ,
    changeCurrentPassword,
    getCurrentUser,
    updateAvatarImage,
    updateCoverImage,
    getChannelProfile,
    getVideo,
    getHistory,
    postVideo
};