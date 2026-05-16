const express = require("express")
const router = express.Router()
const controller = require("../../controller/client/product.controller")

router.get("/", controller.index)
router.get("/detail/:slugProduct", controller.detail)
router.get("/category", controller.category)
router.get("/category/:slugCategory", controller.productCategory)
router.get("/filter", controller.optionsFilter)
router.get("/:slugCategory/filter", controller.optionsFilterProductCategory)

module.exports = router