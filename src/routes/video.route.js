const {Router} = require("express");
const {userAuth} = require("../middlewares/auth.middleware.js");
const {upload} = require("../middlewares/multer.middleware.js");
const { validateVideoDetails } = require("../middlewares/validation.middleware.js");
const router = Router();

const { getVideo , pubishVideo } = require("../controllers/video.controller.js");

router.route("/:videoID").get(userAuth , getVideo);
router.route("/publishVideo").post(userAuth , 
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
    pubishVideo
);

module.exports = {router};