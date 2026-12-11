const {v2 : cloudinary} = require("cloudinary");
const fs = require("fs");

cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadFileOnCloudinary = async (localFilePath)=> {
    try {
        if(!localFilePath) return null;
        
        // file upload :
        const response = await cloudinary.uploader.upload(localFilePath , {resource_type : "auto"});
        // file uploaded successfully :
        console.log(response);
        return response; 
    } catch (error) {
        fs.unlinkSync(localFilePath); // remove the locally saved temporary file as the uploaded operation is failed !!
        return null;
    }
}

module.exports = {uploadFileOnCloudinary};