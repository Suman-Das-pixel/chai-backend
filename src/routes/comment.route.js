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

router.use(userAuth);

router.route("/").post(validateComment , addComment);

router.route("/:videoID").get(getVideoComments);

router.route("/:videoID/:commentID")
.delete(deleteComment)
.patch(validateComment , updateComment);

module.exports = {router};