const Video = require("../models/video.model");
const History = require("../models/history.model");
const {isImageURLValid} = require("../utils/validateURLFormat");
const {uploadFileOnCloudinary} = require("../utils/cloudinary");
const mongoose = require("mongoose");

const getVideoByID = async (req,res) => {

    try {
        
        const {videoID} = req.params;
        
        if(!mongoose.isValidObjectId(videoID)){
            return res.status(400).json({
                success : false,
                message : "Invalid video ID"
            });
        }

        const videoDetails =  await Video.aggregate([
            
            {
                $match : {
                    _id : new mongoose.Types.ObjectId(videoID)
                }
            },

            {
                $lookup : {
                    from : "users",
                    localField : "owner",
                    foreignField : "_id",
                    as : "ownerDetails"
                }
            }, 
            {
                $unwind : "$ownerDetails"
            },
            {
                $project : {
                    videoFile : 1,
                    thumbnail : 1,
                    title : 1,
                    description : 1,
                    views : 1,
                    ownerDetails : {
                        username : 1,
                        fullname : 1 
                    }
                }
            }
        ]);

        if(!videoDetails.length){
            return res.status(404).json({
                success :  false,
                message : "video doesn't exist"
            });
        }
 
        res.status(200).json({
            success : true,
            message : "video fetched successfully",
            video : videoDetails
        });

        try {

            const isUserAlreadyViewTheVideo = await History.findOne(
                {
                    user: req.user._id,
                    video: videoID    
                }
            );

            if(!isUserAlreadyViewTheVideo){
                await Video.findByIdAndUpdate(videoID,
                    {
                        $inc: {
                            views: 1
                        }
                    }
                );
            }

        } catch (err) {
            console.error("views increment error:", err.message);
        }

        try {

            const history = new History({
                user: req.user._id,
                video: videoID
            });

            await history.save();

        } catch (err) {
            console.error("watch history error:", err.message);
        }
        
    } catch (err) {
        return res.status(500).json({
            success :  false,
            message : err.message
        });
    }
}

const getAllVideos = async (req,res) => {
    try {

        const allVideos = await Video.find({});
        if(!allVideos.length){
            return res.status(200).json({
                success : true,
                message : "No videos available now !!"
            });
        }
       const videoDetails =  await Video.aggregate([
            {
                $lookup : {
                    from : "users",
                    localField : "owner",
                    foreignField : "_id",
                    as : "ownerDetails"
                }
            }, 
            {
                $unwind : "$ownerDetails"
            },
            {
                $project : {
                    videoFile : 1,
                    thumbnail : 1,
                    title : 1,
                    description : 1,
                    views : 1,
                    ownerDetails : {
                       username : 1,
                       fullname : 1 
                    }
                }
            }
        ]); 

        return res.status(200).json({
            success : true,
            message : "All videos fetched successfully",
            videos : videoDetails
        });
    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });     
    }
}

const pubishVideo = async (req,res) => {
    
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
            message : "video publish successfully"
        });
    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const deleteVideo = async (req,res) => {

    try {
        const {videoID} = req.params;
        
        if(!mongoose.isValidObjectId(videoID)){
            return res.status(400).json({
                success : false,
                message : "Invalid video ID"
            });
        }

        const video = await Video.findById(videoID);
        if(!video){
            return res.status(404).json({
                success :  false,
                message : "video doesn't exist"
            });
        } 

        if(req.user._id.toString() !== video.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for delete the video"
            });
        }

        await Video.findByIdAndDelete(videoID);
        return res.status(200).json({
            success : true,
            message : "video deleted successfully"
        });
        
    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }    
}

const updateVideo = async (req,res) => {
    try {
        
        const { videoID } = req.params;
        
        if(!mongoose.isValidObjectId(videoID)){
            return res.status(400).json({
                success : false,
                message : "Invalid video ID"
            });
        }
        
        const video = await Video.findById(videoID);
        
        if(!video){
            return res.status(404).json({
                success : false,
                message : "Video doesn't exist !!"
            });
        }
        
        if(req.user._id.toString() !== video.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for update the video"
            });
        }

        const updateData = {};
        req.updatedFields.forEach((field) => {
            if (field === "title" || field === "description") {
                updateData[field] = req.body[field].trim();
            }
        });

        if(req.file){
            if(!(isImageURLValid(req.file.path))){
                return res.status(400).json({
                    success : false,
                    message: "thumbnail must be a valid image URL extension(.jpg, .jpeg, .png, .webp, .gif)"
                });
            }
            const thumbnail = await uploadFileOnCloudinary(req.file.path);
            if(!thumbnail){
                return res.status(500).json({
                    success : false,
                    message : "something wen't wrong while upload the thumbnail"
                });
            }
            updateData.thumbnail = thumbnail.url;
        }
        const updatedVideoDetails = await Video.findByIdAndUpdate(videoID , 
            {
                $set : updateData
            },
            {
                new : true
            }
        );  
        return res.status(200).json({
            success : true,
            message : "video updated successfully",
            updatedVideoDetails
        });
    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

module.exports = {
    getVideoByID , 
    getAllVideos , 
    pubishVideo ,
    deleteVideo , 
    updateVideo
};