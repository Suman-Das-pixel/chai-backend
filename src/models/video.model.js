const {Schema, default: mongoose} = require("mongoose");
const mongooseAggregatePaginate = require("mongoose-aggregate-paginate-v2");

const videoSchema = new Schema({
    videoFile : {
        type : String, //cloouinary url
        required : true
    },
    thumbnail : {
        type : String,
        required : true
    },
    title : {
        type : String,
        required : true
    },
    description : {
        type : String,
        required : true
    },
    owner : {
        type : Schema.Types.ObjectId,
        ref : "User"
    },

} , {timestamps : true});

videoSchema.plugin(mongooseAggregatePaginate);
module.exports = mongoose.model("Video" , videoSchema);
