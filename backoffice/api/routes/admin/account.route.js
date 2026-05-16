const express = require("express")
const router = express.Router()
const multer = require("multer");
const upload = multer();
const uploadCloud = require("../../middlewares/admin/uploadCloud.middleware");
const middleware = require("../../middlewares/admin/permission.middleware")
const controller = require("../../controller/admin/account.controller")

router.get("/", middleware.checkPermission("accounts_view"), controller.index)

// router.get("/create", controller.create)

router.post("/create", middleware.checkPermission("accounts_create"), upload.single("avatar"),
    uploadCloud.upload, controller.createPost)

router.patch("/change-multi", middleware.checkPermission("accounts_edit"), controller.changeMulti)

// router.get("/edit/:id", controller.edit)

router.patch("/edit/:id", middleware.checkPermission("accounts_edit"), upload.single("avatar"),
    uploadCloud.upload, controller.editPatch)

router.patch("/delete/:id", middleware.checkPermission("accounts_delete"), controller.delete)

module.exports = router