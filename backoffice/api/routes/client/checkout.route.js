const express = require("express");
const route = express.Router();
const controller = require("../../controller/client/checkout.controller");

route.get("/", controller.index);
route.post("/order", controller.order);
route.get("/success/:orderId", controller.success);
route.get("/history", controller.history)
route.get("/vnpay-return", controller.vnpayReturn)
route.patch("/cancel/:orderId", controller.cancel)

module.exports = route;
