const Comment = require("../models/comment.model");
const Video = require("../models/video.model");
const mongoose = require("mongoose");

const addComment = async (req,res) => {
    
   try {
    
    const {videoID} = req.params;
    const {content} = req.body;

    if(!mongoose.isValidObjectId(videoID)){
        return res.status(400).json({
            success : false,
            message : "Invalid video ID"
        });
    }

     const video = await Video.findById(videoID);
     if(!video){
        return res.status(404).json({
            sucess :  false,
            message : "Video doesn't exist !!"
        });
     } 
    const comment = new Comment({
        video : videoID,
        owner : req.user._id,
        content
     });

     await comment.save();

     return res.status(200).json({
        success : true,
        message : "comment added sucessfully",
        comment : content
     });
   } catch (err) {

        return res.status(500).json({
            success : false,
            message : err.message
        }); 
   }
}

const getVideoComments = async (req,res) => {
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
                success : false,
                message : "Video doesn't exist"
            });
        }
        const comments = await Comment.find({video : videoID});
        if(!comments.length){

            return res.status(200).json({
                success : false,
                message : "No comments available"
            });
        }

        const commentDetails = await Comment.aggregate([
            {
                $match : {
                    video : new mongoose.Types.ObjectId(videoID)
                }
            },
            {
              $lookup : {
                from : "users",
                localField : "owner",
                foreignField : "_id",
                as : "commentOwnerDetails"
              }  
            },
            {
                $unwind : "$commentOwnerDetails"
            },
            {
                $project : {
                    content : 1,
                    commentOwnerDetails : {
                        username : 1,
                        fullname : 1
                    }     
                }
            }
        ]);

        return res.status(200).json({
            success : true,
            message : "All commnets fetched successfully",
            comments : commentDetails
        });
        
    } catch (err) {
        return res.status(500).json({
            success :  false,
            message : err.message
        });
    }    
}

const deleteComment = async (req,res) => {
    try {
        
        const { videoID , commentID } = req.params;

        if(!mongoose.isValidObjectId(videoID)){
            return res.status(400).json({
                success : false,
                message : "Invalid video ID"
            });
        }

        
        if(!mongoose.isValidObjectId(commentID)){
            return res.status(400).json({
                success : false,
                message : "Invalid comment ID"
            });
        }

        const video = await Video.findById(videoID);
        
        if(!video){
            return res.status(400).json({
                success :  false,
                messgage : "Invalid Video ID !!"
            });
        }

        const comment = await Comment.findById(commentID);

        if(!comment){
            return res.status(400).json({
                success :  false,
                message : "Invalid Comment ID !!"
            });
        }

        if(comment.video.toString() !== videoID){
            return res.status(403).json({
                success :  false,
                messgage : "commentID doesn't match for this video !!"
            });
        }
        if(req.user._id.toString() !== comment.owner.toString()){
            return res.status(403).json({
                success :  false,
                messgage : "You are unauthorized for delete the comment"
            });
        }
        
        await Comment.findByIdAndDelete(commentID);

        return res.status(200).json({
            success :  false,
            messgage : "comment deleted successfully"
        });

    } catch (err) {
        return res.status(500).json({
            success :  false,
            messgage : err.message
        });
    }
}

const updateComment = async (req,res) => {
    try {
        
        const { videoID , commentID } = req.params;
        const {content} = req.body;
        
        if(!mongoose.isValidObjectId(videoID)){
            return res.status(400).json({
                success : false,
                message : "Invalid video ID"
            });
        }

        if(!mongoose.isValidObjectId(commentID)){
            return res.status(400).json({
                success : false,
                message : "Invalid comment ID"
            });
        }

        const video = await Video.findById(videoID);
        
        if(!video){
            return res.status(400).json({
                success :  false,
                messgage : "Invalid Video ID !!"
            });
        }

        const comment = await Comment.findById(commentID);

        if(!comment){
            return res.status(400).json({
                success :  false,
                messgage : "Invalid Comment ID !!"
            });
        }

        if(comment.video.toString() !== videoID){
            return res.status(403).json({
                success :  false,
                messgage : "commentID doesn't match for this video !!"
            });
        }
        if(req.user._id.toString() !== comment.owner.toString()){
            return res.status(403).json({
                success :  false,
                messgage : "You are unauthorized for update the comment"
            });
        }
        
        const updatedComment = await Comment.findByIdAndUpdate(commentID , 
            {
                $set : {
                    content
                }
            }, 
            {
                new : true 
            }   
        );
        return res.status(200).json({
            success :  false,
            messgage : "comment updated successfully",
            updatedComment
        });

    } catch (err) {
        return res.status(500).json({
            success :  false,
            messgage : err.message
        });
    }
}

module.exports = {
    addComment , 
    getVideoComments , 
    deleteComment , 
    updateComment
}