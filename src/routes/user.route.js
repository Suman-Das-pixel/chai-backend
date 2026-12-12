const express = require("express");
const router = express.Router();

const {upload} = require("../middlewares/multer.middleware.js");
const {validateUserRegisteredDetails} = require("../middlewares/validation.middleware.js");
const {userAuth} = require("../middlewares/auth.middleware.js");

const {userRegister} = require("../controllers/user.controller.js");
const {userLogin , userLogout , refreshAccessToken} = require("../controllers/user.controller.js")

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



module.exports = {router};
