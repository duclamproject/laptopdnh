const express = require("express")
const router = express.Router()

// Permisstion Check
const middleware = require("../../middlewares/admin/permission.middleware")
const controller = require("../../controller/admin/user.controller")

router.get("/", middleware.checkPermission("users_view"), controller.index)
router.patch("/edit/:userId/:status", middleware.checkPermission("users_edit"), controller.edit)
router.patch("/change-multi", middleware.checkPermission("users_edit"), controller.changeMulti)
router.patch("/delete/:userId", middleware.checkPermission("users_delete"), controller.delete)

module.exports = router