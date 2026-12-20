const Playlist = require("../models/playlist.model");
const Video = require("../models/video.model");
const User = require("../models/user.model");
const mongoose = require("mongoose");

const createPlaylist = async (req,res) => {
    try {
        const { name , description } = req.body;
        
        const playlist = new Playlist({
            owner : req.user._id,
            name ,
            description
        });
        
        await playlist.save();

        return res.status(200).json({
            success : true,
            message : "Playlist created successfully"
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const addVideoToPlaylist = async (req,res) => {
 
    try {
        
        const {playlistID , videoID} = req.params;
        
        if(!mongoose.isValidObjectId(playlistID)){
            return res.status(400).json({
                success : false,
                message : "Invalid playlist ID"
            });
        }
        
                
        if(!mongoose.isValidObjectId(videoID)){
            return res.status(400).json({
                success : false,
                message : "Invalid video ID"
            });
        }

        const playlist = await Playlist.findById(playlistID);
        
        if(!playlist){
            return res.status(404).json({
                success : false,
                message : "Playlist doesn't exist"
            });
        }

        if(req.user._id.toString() !== playlist.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for add video in the playlist"
            });
        }

        const video = await Video.findById(videoID);

        if(!video){
            return res.status(404).json({
                success : false,
                message : "video deosn't exist"
            });
        }
        
        if(req.user._id.toString() !== video.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for add video in your playlist"
            });
        }

        const afterAddVideoInPlaylist = await Playlist.findByIdAndUpdate(playlistID , 
            {
                $push: {
                    videos : videoID
                }
            },
            {
                new : true
            }
        ).select("-owner");

        return res.status(200).json({
            success : true,
            message : "video added successfully in your playlist",
            playlist : afterAddVideoInPlaylist
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
    
}

const deletePlaylist = async (req,res) => {
    try {
        
        const {playlistID} = req.params;
        
        if(!mongoose.isValidObjectId(playlistID)){
            return res.status(400).json({
                success : false,
                message : "Invalid playlist ID"
            });
        }
               
        const playlist = await Playlist.findById(playlistID);
        
        if(!playlist){
            return res.status(404).json({
                success : false,
                message : "Playlist doesn't exist"
            });
        }

        if(req.user._id.toString() !== playlist.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for delete the playlist"
            });
        }

        await Playlist.findByIdAndDelete(playlistID);
        
        return res.status(200).json({
            success : true,
            message : "Playlist deleted successfully"
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const getPlaylistByID = async (req,res) => {
    try {
        
        const {playlistID} = req.params;
        
        if(!mongoose.isValidObjectId(playlistID)){
            return res.status(400).json({
                success : false,
                message : "Invalid playlist ID"
            });
        }
                
        const playlist = await Playlist.findById(playlistID);
        
        if(!playlist){
            return res.status(404).json({
                success : false,
                message : "Playlist doesn't exist"
            });
        }

        const playlistDetails = await Playlist.aggregate([
            {
                $match : {
                    _id : new mongoose.Types.ObjectId(playlistID) 
                }
            },
            {
                $lookup: {
                   from : "users",
                   localField : "owner",
                   foreignField : "_id",
                   as : "playlistOwnerdetails" 
                }
            },
            {
                $unwind : "$playlistOwnerdetails"
            },
            {
                $project : {
                    name : 1,
                    description : 1,
                    videos : 1,
                    playlistOwnerdetails : {
                        username : 1
                    }
                }
            }
        ]);

        return res.status(200).json({
            success : true,
            message : "Playlist fetched successfully",
            playlist : playlistDetails
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }

}

const getUserPlaylists = async (req,res) => {
    try {
        const {userID} = req.params;
        
        if(!mongoose.isValidObjectId(userID)){
            return res.status(400).json({
                success : false,
                message : "Invalid user ID"
            });
        }

        const user = await User.findById(userID);
        
        if(!user){
            return res.status(404).json({
                success : false,
                message : "user doesn't exist"
            });
        }
        
        const playlists = await Playlist.find({owner : userID});
        
        if(!playlists.length){
            return res.status(200).json({
                success : true,
                message : "No Playlist available to the user"
            });
        }

        const playlistDetails = await Playlist.aggregate([
            {
                $match : {
                  owner : new mongoose.Types.ObjectId(userID) 
                },
            },    
            {
                $lookup: {
                   from : "users",
                   localField : "owner",
                   foreignField : "_id",
                   as : "playlistOwnerdetails" 
                }
            },
            {
                $unwind : "$playlistOwnerdetails"
            },
            {
                $project : {
                    name : 1,
                    description : 1,
                    videos : 1,
                    playlistOwnerdetails : {
                        username : 1
                    }
                }
            }
        ]);

        return res.status(200).json({
            success : true,
            playlists : playlistDetails
        });

    } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const removeVideoFromPlaylist = async (req,res) => {
   
    try {
        
        const {playlistID , videoID} = req.params;
        
        if(!mongoose.isValidObjectId(playlistID)){
            return res.status(400).json({
                success : false,
                message : "Invalid playlist ID"
            });
        }
        
        if(!mongoose.isValidObjectId(videoID)){
            return res.status(400).json({
                success : false,
                message : "Invalid video ID"
            });
        }

        const playlist = await Playlist.findById(playlistID);
        
        if(!playlist){
            return res.status(404).json({
                success : false,
                message : "Playlist doesn't exist"
            });
        }

        if(req.user._id.toString() !== playlist.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for delete video in the playlist"
            });
        }

        if(!(playlist.videos.length)){
            return res.status(200).json({
                success : true,
                message : "Playlist is empty"
            });
        }

        const isVideoExistInPlaylist = playlist.videos.some( (id) => (id.toString() === videoID) );
        
        if(!isVideoExistInPlaylist){
            return res.status(404).json({
                success : true,
                message : "video doesn't exist in your playlist"
            });
        }

        const existingVideos = playlist.videos.filter( (id) => (id.toString() !== videoID) );

        const afterDeleteVideoInPlayist = await Playlist.findByIdAndUpdate(playlist , 
            {
                $set : {
                    videos : existingVideos
                }
            },
            {
                new : true
            }
        ).select("-owner");

        return res.status(200).json({
            success : true,
            message : "video deleted successfylly in your playlist",
            playlist : afterDeleteVideoInPlayist
        });

    } catch (err) {

        return res.status(500).json({
            success : false,
            message : err.message
        });
    }

}

const updatePlaylist = async (req,res) => {
    try {
        
        const {playlistID} = req.params;
        
        if(!mongoose.isValidObjectId(playlistID)){
            return res.status(400).json({
                success : false,
                message : "Invalid playlist ID"
            });
        }
        
        const playlist = await Playlist.findById(playlistID);
        
        if(!playlist){
            return res.status(404).json({
                success : false,
                message : "Playlist doesn't exist"
            });
        }

        if(req.user._id.toString() !== playlist.owner.toString()){
            return res.status(403).json({
                success : false,
                message : "You are not authorized for updated the playlist"
            });
        }
        
        const updatedFields = {};
        const error = [];
        
        for(let field in req.body){
            if(typeof(field === "string")){
                if(req.body[field].trim()){
                    updatedFields[field] = req.body[field].trim();
                }
            }
            else{
                error.push(`"${field}" must be a string value`);
            }
        }

        if(error.length){
            return res.status(400).json({
                success : false,
                message : error
            });
        }

        if(!(Object.keys(updatedFields).length)){
            return res.status(400).json({
                success : false,
                message : "At least one field fill up mandetory"
            });
        }

        const updatedPlaylist = await Playlist.findByIdAndUpdate(playlistID , 
            {
                $set : updatedFields
            },
            {
                new :true
            }
        ).select("-owner");

        return res.status(200).json({
            success : true,
            message : "Playlist updated successfully",
            updatedPlaylist
        });
    } catch (err) {
        
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }    
}


module.exports = {
    createPlaylist , 
    addVideoToPlaylist , 
    deletePlaylist , 
    getPlaylistByID , 
    getUserPlaylists ,
    removeVideoFromPlaylist , 
    updatePlaylist
};