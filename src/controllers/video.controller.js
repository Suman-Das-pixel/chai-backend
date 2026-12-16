const Video = require("../models/video.model");
const History = require("../models/history.model");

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

const pubishVideo = async(req,res)=> {
    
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

module.exports = {getVideo , pubishVideo};