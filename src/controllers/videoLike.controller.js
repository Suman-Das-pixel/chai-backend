const Video  = require("../models/video.model");
const VideoLike = require("../models/videoLike.model");

const likedInVideo = async (req,res) => {
    
    try {
        const { videoID } = req.params;
        
        const video = await Video.findById(videoID);
        
        if(!video){
            return res.status(404).json({
                success : false,
                message : "Video doesn't exist"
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

module.exports = { likedInVideo };