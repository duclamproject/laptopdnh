const productRouters = require("./product.route")
const productCategoryRouters = require("./product-category.route")
const roleRoutes = require("./role.route")
const accountRoutes = require("./account.route")
const userRoutes = require("./user.route")
const authRoutes = require("./auth.route")
const myAcoountRoutes = require("./my-account.route")
const checkoutRoutes = require("./checkout.route")
const dashboardRoutes = require("./dashboard.route")

const authMiddleware = require("../../middlewares/admin/auth.middleware")
const systemConfig = require("../../../config/system")

module.exports = (app) => {
    const PATH_ADMIN = systemConfig.prefixAdmin
    app.use(PATH_ADMIN + "/products", authMiddleware.requireAuth, productRouters)
    app.use(PATH_ADMIN + "/product-category", authMiddleware.requireAuth, productCategoryRouters)
    app.use(PATH_ADMIN + "/roles", authMiddleware.requireAuth, roleRoutes)
    app.use(PATH_ADMIN + "/accounts", authMiddleware.requireAuth, accountRoutes)
    app.use(PATH_ADMIN + "/users", authMiddleware.requireAuth, userRoutes)
    app.use(PATH_ADMIN + "/my-account", authMiddleware.requireAuth, myAcoountRoutes)
    app.use(PATH_ADMIN + "/checkout", authMiddleware.requireAuth, checkoutRoutes)
    app.use(PATH_ADMIN + "/dashboard", authMiddleware.requireAuth, dashboardRoutes)
    app.use(PATH_ADMIN + "/auth", authRoutes)
}