const express = require("express")
const router = express.Router()
const middleware = require("../../middlewares/admin/permission.middleware")
const controller = require("../../controller/admin/checkout.controller")

router.get("/", middleware.checkPermission("checkout_view"), controller.index)
router.patch("/edit/:orderId", middleware.checkPermission("checkout_edit"), controller.edit)
router.patch("/change-multi", middleware.checkPermission("checkout_edit"), controller.changeMulti)
router.patch("/delete/:orderId", middleware.checkPermission("checkout_delete"), controller.delete)

module.exports = router