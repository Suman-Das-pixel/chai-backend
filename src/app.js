const express = require("express");
const cookieParser = require("cookie-parser");
const {router : userRouteHandler} = require("./routes/user.route");
const {router : videoRouteHandler} = require("./routes/video.route");
const app = express();

app.use(express.urlencoded({extended: false}))
app.use(express.static("public"))
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/users" , userRouteHandler);
app.use("/api/v1/video" , videoRouteHandler);



module.exports = {app};