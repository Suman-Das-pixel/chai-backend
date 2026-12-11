const express = require("express");
const router = express.Router();
const {userRegister} = require("../controllers/user.controller");
const {upload} = require("../middlewares/multer.middleware");
const {validateUserRegisteredDetails} = require("../middlewares/validation.middleware");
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



module.exports = {router};
