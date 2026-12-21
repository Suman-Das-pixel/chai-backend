const Comment  = require("../models/comment.model");
const CommentLike = require("../models/commentLike.model");
const mongoose = require("mongoose");

const likedInComment = async (req,res) => {
    
    try {
        const { commentID } = req.params;
                
        if (!mongoose.isValidObjectId(commentID)) {       
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }

        const comment = await Comment.findById(commentID);
        
        if(!comment){
            return res.status(404).json({
                success : false,
                message : "comment doesn't exist"
            });
        }

        const isAlreadyLiked = await CommentLike.findOne({
            comment : commentID,
            likedBy : req.user._id
        });
        
        if(isAlreadyLiked){
            return res.status(400).json({
                success : false,
                message : "You've already liked the comment"
            });
        }

        const commentLike = new CommentLike({
            comment : commentID,
            likedBy : req.user._id
        });

        await commentLike.save();
        
        return res.status(201).json({
            success : true,
            message : "Liked successfully on the comment"
        });

    } catch (err) {
         return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const dislikedInComment = async (req,res) => {
  
    try {
        
        const { commentID } = req.params;
        
        if (!mongoose.isValidObjectId(commentID)) {       
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID"
            });
        }
        
        const comment = await Comment.findById(commentID);
        
        if(!comment){
            return res.status(404).json({
                success : false,
                message : "comment doesn't exist"
            });
        }

        const disliked = await CommentLike.findOneAndDelete({
            comment: commentID,
            likedBy: req.user._id
        });

        if(!disliked){
            return res.status(400).json({
                success : false,
                message : "You haven't liked the comment"
            });
        }   

        return res.status(200).json({
            success : true,
            message : "disliked successfully on the comment"
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

module.exports = { likedInComment ,  dislikedInComment };