const express = require("express");
const router = express.Router();
const middleware = require("../../middlewares/admin/permission.middleware")
const controller = require("../../controller/admin/role.controller");

router.get(`/`, middleware.checkPermission("roles_view"), controller.index);

// router.get(`/create`, controller.create);

router.post(`/create`, middleware.checkPermission("roles_create"), controller.createPost);

// router.get(`/edit/:id`, controller.edit);

router.patch(`/edit/:id`, middleware.checkPermission("roles_edit"), controller.editPatch);

router.patch(`/delete/:id`, middleware.checkPermission("roles_delete"), controller.delete);

router.patch(`/change-multi`, middleware.checkPermission("roles_edit"), controller.changeMulti);

router.get("/permissions", middleware.checkPermission("roles_permissions"), controller.premissions);

router.patch("/permission", middleware.checkPermission("roles_permissions"), controller.premissionsPatch);

module.exports = router;
