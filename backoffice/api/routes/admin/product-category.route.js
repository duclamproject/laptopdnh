const express = require("express")
const router = express.Router()
const multer = require("multer")
const upload = multer()
const uploadCloud = require("../../middlewares/admin/uploadCloud.middleware")
const middleware = require("../../middlewares/admin/permission.middleware")
const controller = require("../../controller/admin/product-category.controller")

router.get("/", middleware.checkPermission("products-category_view"), controller.index)

router.post("/create", middleware.checkPermission("products-category_create"), upload.single("thumbnail"),
    uploadCloud.upload, controller.create)

router.patch("/edit/:id", middleware.checkPermission("products-category_edit"), upload.single("thumbnail"),
    uploadCloud.upload, controller.edit)

router.patch("/delete/:id", middleware.checkPermission("products-category_delete"), controller.delete)

router.patch("/change-multi", middleware.checkPermission("products-category_edit"), controller.changeMulti)

module.exports = router