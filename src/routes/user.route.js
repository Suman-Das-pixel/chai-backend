const express = require("express");
const router = express.Router();

const {upload} = require("../middlewares/multer.middleware.js");
const {
    validateUserRegisteredDetails , 
    validateProfileImage , 
    validateVideoDetails
} = require("../middlewares/validation.middleware.js");
const {userAuth} = require("../middlewares/auth.middleware.js");

const {userRegister} = require("../controllers/user.controller.js");
const {
    userLogin , 
    userLogout , 
    refreshAccessToken ,
    changeCurrentPassword , 
    getCurrentUser , 
    updateAvatarImage,
    updateCoverImage,
    getVideo,
    getHistory,
    getChannelProfile,
    postVideo

} = require("../controllers/user.controller.js")

router.route("/register").post(

    upload.fields([
        {
            name : "avatar",
            maxCount: 1
        },
        {
            name : "coverImage",
            maxCount : 1
        }
    ]),
    validateUserRegisteredDetails,

    userRegister
);

router.route("/login").post(userLogin);
router.route("/logout").post(userAuth , userLogout);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/change-password").patch(userAuth , changeCurrentPassword);
router.route("/current-user").get(userAuth , getCurrentUser);
router.route("/update-avatar-Image").patch(
    userAuth,
    upload.single("avatar"),
    validateProfileImage , 
    updateAvatarImage
);

router.route("/update-cover-Image").patch(
    userAuth,
    upload.single("coverImage"),
    validateProfileImage,
    updateCoverImage
);

router.route("/video/:videoID").get(userAuth , getVideo);
router.route("/history").get(userAuth , getHistory);
router.route("/channel/:username").get(userAuth , getChannelProfile);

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
