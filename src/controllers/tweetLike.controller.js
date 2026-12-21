const Tweet  = require("../models/tweet.model");
const TweetLike = require("../models/tweetLike.model");
const mongoose = require("mongoose");

const likedInTweet = async (req,res) => {
    
    try {
        const { tweetID } = req.params;
        
        if (!mongoose.isValidObjectId(tweetID)) {       
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }

        const tweet = await Tweet.findById(tweetID);
        
        if(!tweet){
            return res.status(404).json({
                success : false,
                message : "Tweet doesn't exist"
            });
        }

        const isAlreadyLiked = await TweetLike.findOne({
            tweet : tweetID,
            likedBy : req.user._id
        });
                
        if(isAlreadyLiked){
            return res.status(400).json({
                success : false,
                message : "You've already liked the tweet"
            });
        }

        const tweetLike = new TweetLike({
            tweet : tweetID,
            likedBy : req.user._id
        });

        await tweetLike.save();
        
        return res.status(201).json({
            success : true,
            message : "Liked successfully on the tweet"
        });

    } catch (err) {
         return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const dislikedInTweet = async (req,res) => {
  
    try {
        
        const { tweetID } = req.params;
        
        if (!mongoose.isValidObjectId(tweetID)) {       
            return res.status(400).json({
                success: false,
                message: "Invalid tweet ID"
            });
        }
        
        const tweet = await Tweet.findById(tweetID);
        
        if(!tweet){
            return res.status(404).json({
                success : false,
                message : "Tweet doesn't exist"
            });
        }

        const disliked = await TweetLike.findOneAndDelete({
            tweet: tweetID,
            likedBy: req.user._id
        });

        if(!disliked){
            return res.status(400).json({
                success : false,
                message : "You haven't liked the tweet"
            });
        }

        return res.status(200).json({
            success : true,
            message : "disliked successfully on the tweet"
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

module.exports = { likedInTweet ,  dislikedInTweet};