const Subscription = require("../models/subscription.model");
const mongoose = require("mongoose");

const getOwnSubscribedChannels = async (req,res) => {
    try {
        
        const subscribedChannels = await Subscription.find({subscriber : req.user._id});
        
        if(!subscribedChannels.length){
            return res.status(200).json({
                success : true,
                message : "You haven't any subscribed channel"
            });
        }

        const subscribedChannelDetails = await Subscription.aggregate([
            {
                $match : {
                    subscriber : new mongoose.Types.ObjectId(req.user._id) 
                }
            },
            {
                $lookup : {
                    from : "users",
                    localField : "channel",
                    foreignField : "_id",
                    as : "channelOwnerDetails"
                }
            },
            {
                $unwind : "$channelOwnerDetails"
            },
            {
                $project : {
                    _id : 0,
                    channelOwnerDetails : {
                        username : 1,
                        avatar : 1
                    }
                }
            }
        ]);

        return res.status(200).json({
            success : true,
            message : "All subscribed channel fetched successfully",
            channels : subscribedChannelDetails
        });

    } catch (err) {
        
        return res.status(500).json({
            success : false,
            message : err.message
        });
    }
}

const getOwnChannelSubscriber = async (req,res) => {
   try {
        const subscibers = await Subscription.find({channel : req.user._id});
        
        if(!subscibers.length){
            return res.status(200).json({
                success : true,
                message : "You haven't any subscriber"
            });
        }

        const subscribersDetails = await Subscription.aggregate([
            {
                $match : {
                    channel : new mongoose.Types.ObjectId(req.user._id),
                }
            },
            {
                $lookup : {
                    from : "users",
                    localField : "subscriber",
                    foreignField : "_id",
                    as : "subscriberDetails"
                }
            },
            {
                $unwind : "$subscriberDetails"
            },
            {
                $project : {
                    _id : 0,
                    subscriberDetails : {
                        username : 1
                    }
                }
            }
        ]);

        return res.status(200).json({
            success : true,
            message : "All subscribers fetched successfully",
            allSubscriber : subscribersDetails
        });

   } catch (err) {
        return res.status(500).json({
            success : false,
            message : err.message
        });   
   }
}

module.exports = { getOwnSubscribedChannels , getOwnChannelSubscriber};
