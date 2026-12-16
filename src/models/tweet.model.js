const { Schema , model } = require("mongoose");

const tweetSchema = new Schema({
    owner : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    content : {
        type : String,
        trim : true
    }
} , { timestamps : true});

module.exports = model("Tweet" , tweetSchema);