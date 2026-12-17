const Tweet = require("../models/tweet.model");
const User = require("../models/user.model");
const {Schema} = require("mongoose");

const createTweet = async (req,res) => {
    try {
        const {content} = req.body;
        
        const tweet = new Tweet({
            owner : req.user._id,
            content
        });
        
        await tweet.save();
        
        return res.status(200).json({
            success : true,
            message : "Tweet created successfully",
            content
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }

}

const deleteTweet = async (req,res) => {
    try {
        const {tweetID} = req.params;
        
        const tweet = await Tweet.findById(tweetID);
        
        if(!tweet){
            return res.status(400).json({
                success : false,
                message : "Invalid Tweet ID"
            });
        }

        if(req.user._id.toString() !== tweet.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for delete the tweet"
            });
        }
        
        await Tweet.findByIdAndDelete(tweetID);
        
        return res.status(200).json({
            success : true,
            message : "Tweet deleted successfully"
        });
        
    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const updateTweet = async (req,res) => {
    try {
        const {tweetID} = req.params;
        const {content} = req.body;
        
        const tweet = await Tweet.findById(tweetID);
        
        if(!tweet){
            return res.status(400).json({
                success : false,
                message : "Invalid Tweet ID"
            });
        }
        
        if(req.user._id.toString() !== tweet.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for update the tweet"
            });
        }
        
        const updatedTweet =  await Tweet.findByIdAndUpdate(tweetID , 
            {
                $set : {
                    content
                }
            },
            {
                new : true
            }
        ).select("-owner");
        
        return res.status(200).json({
            success : true,
            message : "Tweet updated successfully",
            updatedTweet
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const getUserTweets = async (req,res) => {
    try {
        const {userID} = req.params;
        const user = await User.findById(userID);
        
        if(!user){
            return res.status(404).json({
                success : false,
                message : "user not found"
            });
        }

        const tweets = await Tweet.find({owner : userID});
        
        if(!tweets.length){
            return res.status(200).json({
                success : false,
                message : "No tweets is available to the user"
            });
        }
        const tweetDetails = await Tweet.aggregate([
            {
                $match : new Schema.Types.ObjectId(userID) 
            },
            {
                $lookup : {
                    from : "users",
                    localField : "owner",
                    foreignField : "_id",
                    as : "tweetOwnerDetails"
                }
            }, 
            {
                $facet : "$tweetOwnerDetails"
            },
            {
                $project : {
                    content : 1,
                    tweetOwnerDetails : {
                        username : 1
                    }
                }
            }
        ]);
        return res.status(200).json({
            success : true,
            message : "All tweets fetched successfully",
            tweets : tweetDetails
        });
    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
} 

module.exports = {
    createTweet , 
    deleteTweet , 
    updateTweet , 
    getUserTweets
};

