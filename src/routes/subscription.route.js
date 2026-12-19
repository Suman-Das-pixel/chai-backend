const {Router} = require("express");
const router = Router();

const {userAuth} = require("../middlewares/auth.middleware.js");

const {
    
    getOwnSubscribedChannels , 
    getOwnChannelSubscribers ,
    subscribedChannel , 
    unsubscribedChannel

} = require("../controllers/subscription.controller.js");

router.use(userAuth);

router.route("/subscriptions").get(getOwnSubscribedChannels);
router.route("/subscribers").get(getOwnChannelSubscribers);

router.route("/subscribed/:channelID").post(subscribedChannel);
router.route("/unsubscribed/:channelID").delete(unsubscribedChannel);

module.exports = { router };
