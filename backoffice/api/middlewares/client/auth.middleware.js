const User = require("../../models/user.model");
const Cart = require("../../models/cart.model");
const getCartHelper = require("../../../helpers/getCartDetail")

module.exports.requireAuth = async (req, res, next) => {
    if (req.headers.authorization) {
        const tokenUser = req.headers.authorization.split(" ")[1];

        const user = await User.findOne({
            tokenUser: tokenUser,
            deleted: false,
        }).select("-password");

        if (!user) {
            res.json({
                code: 401,
                message: "Token không hợp lệ!",
            });
        }

        // const cart = await Cart.findOne({
        //     user_id: user._id
        // })

        // console.log(cart)

        req.user = user;
        // req.cart = cart;
        req.cart = await getCartHelper(user._id);
        next();
    } else {
        res.json({
            code: 400,
            message: "Vui lòng đăng nhập vào hệ thống!"
        })
    }
};
