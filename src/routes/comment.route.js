const {Router} = require("express");
const router = Router();
const {userAuth} = require("../middlewares/auth.middleware.js");
const {validateContent} = require("../middlewares/validation.middleware.js");
const {
    addComment , 
    getVideoComments , 
    deleteComment , 
    updateComment
} = require("../controllers/comment.controller.js");

router.use(userAuth);

router.route("/").post(validateContent , addComment);

router.route("/:videoID").get(getVideoComments);

router.route("/:videoID/:commentID")
.delete(deleteComment)
.patch(validateContent , updateComment);

module.exports = {router};