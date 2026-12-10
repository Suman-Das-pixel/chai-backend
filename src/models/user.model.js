const {Schema} = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userSchema = new Schema({
    username : {
        type : String,
        required : true,
        unique : true,
        lowercase : true,
        trim : true
    },
    email: {
        type : String,
        required : true,
        unique : true,
        lowercase : true,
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
    this.password = await bcrypt.hash(this.password , 10);
    next();
});

// checking for corret passowrd :
userSchema.methods.isPasswordMatch = async function(password){
    return await bcrypt.compare(password , this.password);
}

// generate access token :

userSchema.methods.generateAccessToken =  function (){
   return jwt.sign(
        {
            _id : this._id,
            email : this.email,
            username : this.username
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn : process.env.ACCESS_TOKEN_EXPIRY
        }
    );
}

// generate refresh token :
userSchema.methods.generateRefreshToken =  function (){
   return jwt.sign(
        {
            _id : this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn : process.env.REFRESH_TOKEN_EXPIRY
        }
    );
}
module.exports = mongoose.model("User" , userSchema);
