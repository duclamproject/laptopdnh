const Cart = require("../api/models/cart.model")
const Product = require("../api/models/product.model")
const productHelper = require("./products");

const getCartDetail = async (userId) => {
    const cart = await Cart.findOne({ user_id: userId }).lean();

    if (cart && cart.products.length > 0) {
        for (const item of cart.products) {
            const productInfor = await Product.findOne({
                _id: item.product_id,
                deleted: false
            }).lean();

            if (productInfor) {
                productInfor.priceNew = productHelper.priceNewProduct(productInfor);
                item.productInfor = productInfor;
                item.totalPrice = productInfor.priceNew * item.quantity;
            } else {
                item.totalPrice = 0;
            }
        }

        cart.totalPrice = cart.products.reduce(
            (sum, item) => sum + (item.totalPrice || 0),
            0
        );
    } else if (cart) {
        cart.totalPrice = 0;
    }

    return cart;
};

module.exports = getCartDetail