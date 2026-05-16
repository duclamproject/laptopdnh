const homeRouters = require("./home.route")
const productRouters = require("./product.route")
const cartRouters = require("./cart.route")
const checkoutRouters = require("./checkout.route")
const searchRouters = require("./search.route")
const userRouters = require("./user.route")
const chatbotRouters = require("./chatbot.route")

const authMiddleware = require("../../middlewares/client/auth.middleware")

module.exports = (app) => {
    app.use("/", homeRouters)
    app.use("/products", productRouters)
    app.use("/search", searchRouters)
    app.use("/cart", authMiddleware.requireAuth, cartRouters)
    app.use("/checkout", authMiddleware.requireAuth, checkoutRouters)
    app.use("/user", userRouters)
    app.use("/chatbot", chatbotRouters)
}