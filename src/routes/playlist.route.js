const { Router } = require("express");
const router = Router();

const { userAuth } = require("../middlewares/auth.middleware.js");
const { validatePlaylistDetails } = require("../middlewares/validation.middleware.js");

const {
    createPlaylist , 
    addVideoToPlaylist , 
    deletePlaylist , 
    getPlaylistByID , 
    getUserPlaylists ,
    removeVideoFromPlaylist , 
    updatePlaylist
} = require("../controllers/playlist.controller.js");

router.use(userAuth);

router.route("/").post(validatePlaylistDetails , createPlaylist);

router.route("/users/:userID").get(getUserPlaylists);

router.route("/:playlistID")
.get(getPlaylistByID)
.patch(updatePlaylist)
.delete(deletePlaylist);

router.route("/:playlistID/:videoID")
.post(addVideoToPlaylist)
.delete(removeVideoFromPlaylist);

module.exports = {router};