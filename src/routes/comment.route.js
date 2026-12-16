const {Router} = require("express");
const router = Router();
const {userAuth} = require("../middlewares/auth.middleware.js");
const {validateComment} = require("../middlewares/validation.middleware.js");
const {
    addComment , 
    getVideoComments , 
    deleteComment , 
    updateComment
} = require("../controllers/comment.controller.js");

router.route("/:videoID")
.get(userAuth , getVideoComments)
.post(userAuth , validateComment , addComment);

router.route("/:videoID/:commentID")
.delete(userAuth , deleteComment)
.patch(userAuth , validateComment , updateComment);

module.exports = {router};