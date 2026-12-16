const isImageURLValid = (localImagePath)=> {
    const imageRegex = /\.(jpg|jpeg|png|webp|gif)$/i; 
    if (!(imageRegex.test(localImagePath))) return false;
    return true;
}

const isVideoURLValid = (localVideoPath) => {
    const videoRegex = /\.(mp4|mkv|mov|avi|webm|flv|wmv|m4v)$/i;
    if (!(videoRegex.test(localVideoPath))) return false;
    return true;
}

module.exports = {isImageURLValid , isVideoURLValid};

