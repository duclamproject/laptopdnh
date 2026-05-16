const uploadToCloudinary = require("../../../helpers/uploadToCloudinary");

module.exports.upload = async (req, res, next) => {
    if (req.file) {
        const result = await uploadToCloudinary(req.file.buffer);
        console.log(result);
        req.body[req.file.fieldname] = result;
    }
    next();
};

module.exports.uploadFields = async (req, res, next) => {
    try {
        if (req.files) {
            if (req.files.thumbnail && req.files.thumbnail.length > 0) {
                const result = await uploadToCloudinary(req.files.thumbnail[0].buffer);
                req.body.thumbnail = result;
            }

            if (req.files.images && req.files.images.length > 0) {
                const uploadPromises = req.files.images.map(file => uploadToCloudinary(file.buffer));
                const results = await Promise.all(uploadPromises);
                req.body.images = results;
            }
        }
        next();
    } catch (error) {
        console.log(error);
        res.json({ code: 400, message: "Lỗi upload ảnh!" });
    }
};