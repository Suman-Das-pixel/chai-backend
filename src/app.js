const express = require("express");
const cookieParser = require("cookie-parser");

const {router : userRouteHandler} = require("./routes/user.route");
const {router : videoRouteHandler} = require("./routes/video.route");
const {router : commentRouteHandler} = require("./routes/comment.route");
const {router : tweetRouteHandler} = require("./routes/tweet.route");
const {router : playlistRouteHandler} = require("./routes/playlist.route");
const {router : subscriptionRouteHandler} = require("./routes/subscription.route");

const app = express();

app.use(express.urlencoded({extended: false}))
app.use(express.static("public"))
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/users" , userRouteHandler);
app.use("/api/v1/videos" , videoRouteHandler);
app.use("/api/v1/comments" , commentRouteHandler);
app.use("/api/v1/tweets" , tweetRouteHandler);
app.use("/api/v1/playlists" , playlistRouteHandler);

app.use("/api/v1/subscriptions" , subscriptionRouteHandler);

module.exports = {app};