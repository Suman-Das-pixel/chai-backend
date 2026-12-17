const {Router} = require("express");
const {userAuth} = require("../middlewares/auth.middleware.js");
const {upload} = require("../middlewares/multer.middleware.js");
const { validateVideoDetails } = require("../middlewares/validation.middleware.js");
const router = Router();

const { 
    getVideo , 
    getAllVideos , 
    pubishVideo , 
    deleteVideo ,
    updateVideo 
} = require("../controllers/video.controller.js");

router.use(userAuth);

router.route("/")
.get(getAllVideos)
.post(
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

router.route("/:videoID")
.get(getVideo)
.patch(updateVideo)
.delete(deleteVideo);


module.exports = {router};