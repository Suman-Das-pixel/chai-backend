const {Router} = require("express");
const {userAuth} = require("../middlewares/auth.middleware.js");
const {upload} = require("../middlewares/multer.middleware.js");
const { validateVideoDetails , checkWhichFieldIsUpdatedForVideos } = require("../middlewares/validation.middleware.js");
const router = Router();

const { 
    getVideoByID , 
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
.get(getVideoByID)
.patch(
    upload.single("thumbnail"),
    checkWhichFieldIsUpdatedForVideos,
    updateVideo
)
.delete(deleteVideo);


module.exports = {router};