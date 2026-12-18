const Comment  = require("../models/comment.model");
const CommentLike = require("../models/commentLike.model");

const likedInComment = async (req,res) => {
    
    try {
        const { commentID } = req.params;
        
        const comment = await Comment.findById(commentID);
        
        if(!comment){
            return res.status(404).json({
                success : false,
                message : "comment doesn't exist"
            });
        }

        const commentLike = new CommentLike({
            comment : commentID,
            likedBy : req.user._id
        });

        await commentLike.save();
        
        return res.status(200).json({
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

module.exports = { likedInComment };