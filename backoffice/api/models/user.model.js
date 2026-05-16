const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            trim: true
        },
        email: {
            type: String,
            lowercase: true,
            trim: true
        },
        position: Number,
        password: String,
        tokenUser: String,
        phone: String,
        avatar: String,
        address: String,
        deletedAt: Date,
        status: {
            type: String,
            default: "active",
        },
        expireAt: { type: Date, expires: 31536000 },
        deleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);
const User = mongoose.model("User", userSchema, "users");
module.exports = User;
