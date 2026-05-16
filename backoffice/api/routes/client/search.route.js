const express = require("express")
const router = express.Router()
const controller = require("../../controller/client/search.controller")

router.get("/", controller.index)
router.get("/filter", controller.optionsFilter)
module.exports = router