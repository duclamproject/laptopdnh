const Cart = require("../../models/cart.model");
const Product = require("../../models/product.model");
// const productHelper = require("../../../helpers/products");
const getCartHelper = require("../../../helpers/getCartDetail")


// [GET] :/cart/
module.exports.index = async (req, res) => {
    try {
        // console.log(req.cart)
        // const cart = await getCartHelper(req.user._id)

        res.json({
            code: 200,
            message: "Lấy chi tiết giỏ hàng thành công!",
            pageTitle: "Giỏ hàng",
            cartDetail: req.cart,
        })

    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [POST] : cart/add/:productId
module.exports.addPost = async (req, res) => {
    try {
        const productId = req.params.productId;
        const quantity = parseInt(req.body.quantity);

        const product = await Product.findOne({
            _id: productId,
            deleted: false
        });
        const cart = await Cart.findOne({
            user_id: req.user._id,
        });

        const exitsProductInCart = cart.products.find(
            (item) => item.product_id == productId
        );

        if (!product) {
            return res.json({
                code: 404,
                message: "Sản phẩm không tồn tại!"
            });
        }

        if (product.stock < quantity) {
            return res.json({
                code: 400,
                message: `Chỉ còn lại ${product.stock} sản phẩm!`
            });
        }

        if (exitsProductInCart) {
            const newQuantity = exitsProductInCart.quantity + quantity;
            if (newQuantity >= product.stock) {
                return res.json({
                    code: 400,
                    message: `Bạn đã đặt số lượng tối đa có thể`
                });
            }
            await Cart.updateOne(
                {
                    user_id: req.user._id,
                    "products.product_id": productId,
                },
                {
                    "products.$.quantity": newQuantity,
                }
            );
        } else {
            const objectCart = {
                product_id: productId,
                quantity: quantity,
            };
            await Cart.updateOne(
                {
                    user_id: req.user._id,
                },
                { $push: { products: objectCart } }
            );
        }

        const cartRes = await getCartHelper(req.user._id)

        res.json({
            code: 200,
            message: "Thêm sản phẩm vào giỏ hàng thành công!",
            cartRes: cartRes
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [GET] :/delete/productId
module.exports.delete = async (req, res) => {
    try {
        const productId = req.params.productId;
        // $pull: Kéo 1 sản phẩm ra khỏi giỏ hàng
        await Cart.updateOne(
            {
                user_id: req.user._id
            },
            {
                $pull: { products: { product_id: productId } },
            }
        );
        const cartRes = await getCartHelper(req.user._id)
        res.json({
            code: 200,
            message: "Xóa sản phẩm trong giỏ hàng thành công!",
            cartDetail: cartRes
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [GET]: /update/:productId/:quantity
module.exports.update = async (req, res) => {
    try {
        const productId = req.params.productId;
        const quantity = parseInt(req.params.quantity);
        const userId = req.user._id;

        const product = await Product.findOne({ _id: productId, deleted: false });
        if (!product) {
            return res.json({ code: 404, message: "Sản phẩm không còn tồn tại!" });
        }

        if (quantity > product.stock) {
            return res.json({
                code: 400,
                message: `Chỉ còn ${product.stock} sản phẩm, không thể tăng thêm!`
            });
        }

        await Cart.updateOne(
            {
                user_id: userId,
                "products.product_id": productId,
            },
            {
                $set: { "products.$.quantity": quantity }
            }
        );

        const cartRes = await getCartHelper(req.user._id)

        res.json({
            code: 200,
            message: "Cập nhật số lượng thành công!",
            cartDetail: cartRes
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        });
    }
};
