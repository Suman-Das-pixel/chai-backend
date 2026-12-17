const {Schema , model} = require("mongoose");

const playlistSchema = new Schema({
    owner : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    videos : [{
        type : Schema.Types.ObjectId,
        ref : "Video"
    }],
    name : {
        type : String,
        required : true,
        trim : true
    },
    description: {
        type : String,
        required : true,
        trim : true
    }
} , { timestamps : true });

module.exports = model("Playlist" , playlistSchema);
