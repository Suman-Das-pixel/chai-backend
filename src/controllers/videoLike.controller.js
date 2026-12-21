const Video  = require("../models/video.model");
const VideoLike = require("../models/videoLike.model");
const mongoose = require("mongoose");

const likedInVideo = async (req,res) => {
    
    try {
        const { videoID } = req.params;
        
        if (!mongoose.isValidObjectId(videoID)) {       
            return res.status(400).json({
                success: false,
                message: "Invalid video ID"
            });
        }

        const video = await Video.findById(videoID);
        
        if(!video){
            return res.status(404).json({
                success : false,
                message : "Video doesn't exist"
            });
        }

        const isAlreadyLiked = await VideoLike.findOne({
            video : videoID,
            likedBy : req.user._id
        });

        if(isAlreadyLiked){
            return res.status(400).json({
                success : false,
                message : "You've already liked the video"
            });
        }

        const videoLike = new VideoLike({
            video : videoID,
            likedBy : req.user._id
        });

        await videoLike.save();
        
        return res.status(200).json({
            success : true,
            message : "Liked successfully on the video"
        });

    } catch (err) {
         return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const dislikedInVideo = async (req,res) => {
  
    try {
        
        const { videoID } = req.params;
        
        if (!mongoose.isValidObjectId(videoID)) {       
            return res.status(400).json({
                success: false,
                message: "Invalid video ID"
            });
        }

        const video = await Video.findById(videoID);
        
        if(!video){
            return res.status(404).json({
                success : false,
                message : "video doesn't exist"
            });
        }

                        
        const disliked = await VideoLike.findOneAndDelete({
            video: videoID,
            likedBy: req.user._id
        });

        if(!disliked){
            return res.status(400).json({
                success : false,
                message : "You haven't liked the video"
            });
        }

        return res.status(200).json({
            success : true,
            message : "disliked successfully on the video"
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const getLikedVideos = async (req,res) => {
    try {
       
        const likedVideoDetials = await VideoLike.aggregate([
        {
            $lookup: {
                from: "users",
                localField: "likedBy",
                foreignField: "_id",
                as: "likedOwnerDetails"
            }   
        },
        {
            $unwind: "$likedOwnerDetails"
        },
        {
            $group: {
                _id: "$video",
                allLikes: {
                    $push: {
                        likedOwnerDetails: {
                            username: "$likedOwnerDetails.username"
                        }
                    }
                },
            }
        },]);

        if(!likedVideoDetials.length){
            return res.status(200).json({
                success : true,
                message : "No Liked videos available now"
            });
        }
        
        return res.status(200).json({
            succes : true,
            message : "All liked videos fetched successfully",
            likedVideos : likedVideoDetials
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

module.exports = { likedInVideo , dislikedInVideo , getLikedVideos};