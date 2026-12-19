const { Router } = require("express");
const router = Router();
const { userAuth } = require("../middlewares/auth.middleware.js");

const {

    likedInTweet ,
    dislikedInTweet

} = require("../controllers/tweetLike.controller.js");

router.use(userAuth);

router.route("/:tweetID")
.post(likedInTweet)
.delete(dislikedInTweet);

module.exports = { router };