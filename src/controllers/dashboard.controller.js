const User = require("../models/user.model");
const Video = require("../models/video.model");
const Subscription = require("../models/subscription.model");
const videoLike = require("../models/videoLike.model");
const mongoose = require("mongoose");

const getChannelVideos = async (req,res) => {
    
    try {
        
        const {channelID} = req.params;
        
        if(!mongoose.isValidObjectId(channelID)){
            return res.status(400).json({
                success : false,
                message : "Invalid channel ID"
            });
        }
        
        const channel = await User.findById(channelID);
        
        if(!channel){
            return res.status(404).json({
                success : false,
                message : "channel doesn't exist"
            });
        }


        const videoDetails =  await Video.aggregate([
            
            {
                $match : {
                    owner : new mongoose.Types.ObjectId(channelID)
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
                    _id : 0,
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
            return res.status(200).json({
                success : true,
                message : "No videos available now",
                videos : []
            });
        }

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

const getOwnChannelStats = async (req,res) => {
    
    try {
        
     const videoStats = await Video.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(req.user._id)
            }
        },

       {
            $lookup: {
                from: "videolikes",
                localField: "_id",
                foreignField: "video",
                as: "likeDetails"
            }
        },

    {
        $addFields: {
            totalLikes: {
                $size: "$likeDetails"
            }
        }
    },

    {
        $group: {
            _id: null,
            totalViews: {
                $sum: "$views"
            },
            totalVideos: {
                $sum: 1
            },
            totalLikes: {
                $sum: "$totalLikes"
            }
        }
    },

    {
        $project: {
            _id: 0,
            totalViews: 1,
            totalVideos: 1,
            totalLikes: 1
        }
    }
]);

    const totalSubscribers = await Subscription.countDocuments({
        channel: req.user._id
    });


    const stats = videoStats[0] || {
        totalViews: 0,
        totalVideos: 0,
        totalLikes: 0
    };


    return res.status(200).json({
        success: true,
        message: "Channel stats fetched successfully",
        totalVideos: stats.totalVideos,
        totalViews: stats.totalViews,
        totalLikes: stats.totalLikes,
        totalSubscribers
    });
    
    } catch (err) {

        return res.status(500).json({
            success : false,
            message : err.message
        });    
    }
}

module.exports = { getChannelVideos , getOwnChannelStats };