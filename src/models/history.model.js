const {Schema , model} = require("mongoose");

const historySchema = new Schema({
    user : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },
    video : {
        type : Schema.Types.ObjectId,
        ref : "Video"
    }
} , { timestamps : true });

module.exports = model("History" , historySchema);