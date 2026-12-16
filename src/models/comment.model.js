const { Schema , model } = require("mongoose");

const commentSchema = new Schema({
    video : {
        type : Schema.Types.ObjectId,
        ref : "Video"
    },
    owner : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    content : {
        type : String,
        trim : true
    }
} , { timestamps : true});

module.exports = model("Comment" , commentSchema);