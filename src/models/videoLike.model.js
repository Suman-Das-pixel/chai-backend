const {Schema , model } = require("mongoose");

const videoLikeSchema = new Schema({
    video : {
        type : Schema.Types.ObjectId,
        ref : "Video"
    },
    likedBy : {
        type : Schema.Types.ObjectId,
        ref : "User"
    }
});

module.exports = model("Videolike" , videoLikeSchema);
