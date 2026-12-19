const { Router } = require("express");
const router = Router();
const { userAuth } = require("../middlewares/auth.middleware.js");

const {

    likedInComment , 
    dislikedInComment

} = require("../controllers/commentLike.controller.js");

router.use(userAuth);

router.route("/:commentID")
.post(likedInComment)
.delete(dislikedInComment);

module.exports = { router };