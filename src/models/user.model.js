const {Schema} = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new Schema({
    username : {
        type : String,
        required : true,
        unique : true,
        trim : true
    },
    email: {
        type : String,
        required : true,
        unique : true,
        trim : true
    },
    fullname : {
        type : String,
        required : true,
        trim : true,
        index : true // for searching purpose
    },
    avatar : {
        type : String, // cloudinary url
        required : true
    },
    coverImage : {
        type : String // cloudinary url
    },
    watchHistory: [
        {
            type : Schema.Types.ObjectId,
            ref : "Video"
        }
    ],
    password : {
        type : String,
        required : true
    },
    refreshToken : {
        type : String
    }
},
{
    timestamps : true
});

// before save the document , hashed the password if the password update(using "pre" middleware) :
userSchema.pre("save" , async function(next){
    if(!this.isModified("password")) return next();
    this.password = bcrypt.hash(this.password , 10);
    next();
});

// checking for corret passowrd :
userSchema.methods.isPasswordMatch = async function(password){
    return await bcrypt.compare(password , this.password);
}

module.exports = mongoose.model("User" , userSchema);
