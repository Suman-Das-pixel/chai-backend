const Tweet  = require("../models/tweet.model");
const TweetLike = require("../models/tweetLike.model");

const likedInTweet = async (req,res) => {
    
    try {
        const { tweetID } = req.params;
        
        const tweet = await Tweet.findById(tweetID);
        
        if(!tweet){
            return res.status(404).json({
                success : false,
                message : "Tweet doesn't exist"
            });
        }

        const tweetLike = new TweetLike({
            tweet : tweetID,
            likedBy : req.user._id
        });

        await tweetLike.save();
        
        return res.status(200).json({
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

module.exports = { likedInTweet };