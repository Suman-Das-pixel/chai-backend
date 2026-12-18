const {Schema , model } = require("mongoose");

const commentLikeSchema = new Schema({
    comment : {
        type : Schema.Types.ObjectId,
        ref : "Comment"
    },
    likedBy : {
        type : Schema.Types.ObjectId,
        ref : "User"
    }
});

module.exports = model("Commentlike" , commentLikeSchema);
