const express = require("express");
const router = express.Router();
const authMiddleware = require("../../middlewares/client/auth.middleware");
const validated = require("../../validated/client/resetPassword.validated")
const controller = require("../../controller/client/user.controller");
const multer = require("multer");
const upload = multer();
const uploadCloud = require("../../middlewares/client/uploadCloud.middleware");

// Auth
router.post("/login", controller.login);
router.post("/register", controller.register);
router.post("/password/forgot", controller.forgotPassword);
router.post("/password/otp", controller.otpPassword);
router.post("/password/reset", authMiddleware.requireAuth, validated.resetPassword, controller.resetPassword);

// Info User
router.get("/info-user", authMiddleware.requireAuth, controller.detail);
router.patch(
    "/edit",
    authMiddleware.requireAuth,
    upload.single("avatar"),
    uploadCloud.upload,
    controller.edit);

module.exports = router;
