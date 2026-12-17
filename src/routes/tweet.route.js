const {Router} = require("express");
const router = Router();

const {userAuth} = require("../middlewares/auth.middleware.js");

const {
    createTweet , 
    deleteTweet , 
    updateTweet , 
    getUserTweets
} = require("../controllers/tweet.controller.js");

router.use(userAuth);

router.route("/").post(createTweet);

router.route("/user/:userID").get(getUserTweets);

router.route("/:tweetID")
.delete(deleteTweet)
.patch(updateTweet);

module.exports = {router};