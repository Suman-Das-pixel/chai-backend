const Subscription = require("../models/subscription.model");
const User = require("../models/user.model");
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

const getOwnChannelSubscribers = async (req,res) => {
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

const subscribedChannel = async (req,res) => {
    
    try {
        
        const {channelID} = req.params;
        
        if (!mongoose.isValidObjectId(channelID)) {
            
            return res.status(400).json({
                success: false,
                message: "Invalid channel ID"
            });
        }
        
        if(req.user._id.toString() === channelID){
            return res.status(400).json({
                success : false,
                message : "You can't subscribed your own channel"
            });
        }
        
        const channel = await User.findById(channelID);
        
        if(!channel){
            return res.status(404).json({
                success : false,
                message : "channel doesn't exist"
            });
        }

        const isAlreadySubscribed = await Subscription.findOne(
            {
                subscriber : req.user._id,
                channel : channelID
            }
        );

        if(isAlreadySubscribed){
            return res.status(400).json({
                success : false,
                message : "You Already subscribed the channel"
            });
        }

        const subscribed = new Subscription({
            subscriber : req.user._id,
            channel : channelID
        });
        
        await subscribed.save();

        return res.status(201).json({
            success : true,
            message : "subscribed successfully"
        });

    } catch (err) {
        
        return res.status(500).json({
            success : false,
            message : err.message
        });
        
    }
}

const unsubscribedChannel = async (req,res) => {
    
    try {
        
        const {channelID} = req.params;
        
        if (!mongoose.isValidObjectId(channelID)) {
            
            return res.status(400).json({
                success: false,
                message: "Invalid channel ID"
            });
        }

        if(req.user._id.toString() === channelID){
            
            return res.status(400).json({
                success : false,
                message : "Channel ID is invalid due to perform unsubscribed"
            });
        }
        
        const channel = await User.findById(channelID);
        
        if(!channel){
            return res.status(404).json({
                success : false,
                message : "channel doesn't exist"
            });
        }

        const unsubscribedChannel = await Subscription.findOneAndDelete(
            {
                subscriber : req.user._id,
                channel : channelID
            }
        );

        if(!unsubscribedChannel){
            return res.status(400).json({
                success : false,
                message : "You haven't subscribed the channel"
            });
        }

        return res.status(200).json({
            success : true,
            message : "unsubscribed successfully"
        });

    } catch (err) {
        
        return res.status(500).json({
            success : false,
            message : err.message
        });
        
    }
}

module.exports = { 
    getOwnSubscribedChannels , 
    getOwnChannelSubscribers , 
    subscribedChannel , 
    unsubscribedChannel
};
