const express = require("express")
const router = express.Router()
const multer = require("multer");
const upload = multer();
const uploadCloud = require("../../middlewares/admin/uploadCloud.middleware");
const middleware = require("../../middlewares/admin/permission.middleware")
const controller = require("../../controller/admin/product.controller")

router.get("/", middleware.checkPermission("products_view"), controller.index)

router.get("/detail/:id", middleware.checkPermission("products_view"), controller.detail)

router.patch("/change-multi", middleware.checkPermission("products_edit"), controller.changeMulti)

router.post(
    "/create",
    middleware.checkPermission("products_create"),
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'images', maxCount: 10 }
    ]),
    uploadCloud.uploadFields,
    controller.create
)

router.patch(
    "/edit/:id",
    middleware.checkPermission("products_edit"),
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        { name: 'images', maxCount: 10 }
    ]),
    uploadCloud.uploadFields,
    controller.edit
)

router.patch("/delete/:id", middleware.checkPermission("products_delete"), controller.delete)

module.exports = router