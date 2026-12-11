const isImageURLValid = (localImagePath)=> {
    if (!/\.(jpg|jpeg|png|webp|gif)$/i.test(localImagePath)) return false;
    return true;
}

module.exports = {isImageURLValid};

