const {Schema , model } = require("mongoose");

const tweetLikeSchema = new Schema({
    tweet : {
        type : Schema.Types.ObjectId,
        ref : "Tweet"
    },
    likedBy : {
        type : Schema.Types.ObjectId,
        ref : "User"
    }
});

module.exports = model("Tweetlike" , tweetLikeSchema);
