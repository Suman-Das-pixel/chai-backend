const { Router } = require("express");
const router = Router();
const { userAuth } = require("../middlewares/auth.middleware.js");

const {
    likedInVideo , 
    dislikedInVideo , 
    getLikedVideos
} = require("../controllers/videoLike.controller.js");

router.use(userAuth);

router.route("/videos").get(getLikedVideos);

router.route("/video/:videoID")
.post(likedInVideo)
.delete(dislikedInVideo);

module.exports = { router };