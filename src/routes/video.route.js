const {Router} = require("express");
const {userAuth} = require("../middlewares/auth.middleware.js");
const {upload} = require("../middlewares/multer.middleware.js");
const { validateVideoDetails } = require("../middlewares/validation.middleware.js");
const router = Router();

const { getVideo , postVideo } = require("../controllers/video.controller.js");

router.route("/:videoID").get(userAuth , getVideo);
router.route("/post-video").post(userAuth , 
    upload.fields([
        {
            name : "video",
            maxCount: 1
        },
        {
            name : "thumbnail",
            maxCount : 1
        }
    ]),

    validateVideoDetails , 
    postVideo
);

module.exports = {router};