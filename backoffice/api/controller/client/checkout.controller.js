const Cart = require("../../models/cart.model");
const Product = require("../../models/product.model");
const Order = require("../../models/order.model");
const productHelper = require("../../../helpers/products");
const getCartHelper = require("../../../helpers/getCartDetail")

const { VNPay, ProductCode, VnpLocale, dateFormat } = require('vnpay');

const vnpay = new VNPay({
    tmnCode: process.env.TMNCODE,
    secureSecret: process.env.SECURESECRET,
    vnpayHost: process.env.VNPAYHOST,
    testMode: true,
});

// [GET] :/checkout
module.exports.index = async (req, res) => {
    try {
        res.json({
            code: 200,
            message: "Lấy chi tiết giỏ hàng thành công!",
            cartDetail: req.cart,
        })

    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};
// [POST] :/checkout/order
module.exports.order = async (req, res) => {
    try {
        const cart = req.cart
        const paymentMethod = req.body.paymentMethod

        const userInfor = {
            fullName: req.body.fullName,
            phone: req.body.phone,
            address: req.body.address,
        }

        let products = [];
        for (const product of cart.products) {
            const objectProduct = {
                product_id: product.product_id,
                price: product.productInfor.price,
                discountPercentage: product.productInfor.discountPercentage,
                quantity: product.quantity,
            };
            products.push(objectProduct);
            if (paymentMethod === 'COD') {
                await Product.updateOne({ _id: product.product_id }, { $inc: { stock: -product.quantity, sold: product.quantity } });
            }
        }

        const countOrders = await Order.countDocuments();

        const objectOrder = {
            user_id: req.user._id,
            cart_id: cart._id,
            userInfor: userInfor,
            products: products,
            notes: req.body.notes,
            paymentMethod: paymentMethod,
            position: parseInt(countOrders + 1)
        };
        const order = new Order(objectOrder);
        await order.save();

        if (paymentMethod === 'VNPAY') {
            const totalPrice = cart.products.reduce((sum, item) => sum + (item.productInfor.priceNew * item.quantity), 0);

            const paymentUrl = vnpay.buildPaymentUrl({
                vnp_Amount: totalPrice,
                vnp_IpAddr: '127.0.0.1',
                vnp_TxnRef: order._id.toString(),
                vnp_OrderInfo: `Thanh toan don hang ${order._id}`,
                vnp_OrderType: ProductCode.Other,
                vnp_ReturnUrl: `http://localhost:3000/checkout/vnpay-return`,
                vnp_Locale: VnpLocale.VN,
                vnp_CreateDate: dateFormat(new Date()),
            });

            return res.json({
                code: 200,
                paymentMethod: 'VNPAY',
                paymentUrl: paymentUrl
            });
        }

        await Cart.updateOne({ _id: cart._id }, { products: [] });
        const cartDetail = await getCartHelper(req.user._id)
        res.json({
            code: 200,
            message: "Xử lý đặt hàng thành công!",
            cartDetail: cartDetail,
            orderId: order._id
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [GET]: /checkout/success/:orderId
module.exports.success = async (req, res) => {
    try {
        const orderId = req.params.orderId;

        const order = await Order.findOne({
            _id: orderId,
        }).lean();

        for (const product of order.products) {
            const productInfor = await Product.findOne({
                _id: product.product_id,
            }).select("title thumbnail slug").lean();
            product.productInfor = productInfor;
            product.priceNew = productHelper.priceNewProduct(product);
            product.totalPrice = product.priceNew * product.quantity;
        }

        order.totalPrice = order.products.reduce(
            (sum, item) => sum + item.totalPrice,
            0
        );

        // console.log(order)

        res.json(
            {
                code: 200,
                message: "Đặt hàng thành công!",
                order: order,
            }
        )
    } catch (error) {
        console.log(error)
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [GET]: /checkout/history
module.exports.history = async (req, res) => {
    try {
        // console.log(req.user)
        const orders = await Order.find({
            user_id: req.user._id,
            deleted: false,
        }).sort({ position: "desc" })
        res.json({
            code: 200,
            message: "Lấy lịch sử đơn hàng thành công!",
            orders: orders
        })

    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [GET] :/checkout/vnpay-return
module.exports.vnpayReturn = async (req, res) => {
    try {
        const verify = vnpay.verifyReturnUrl(req.query);
        const orderId = verify.vnp_TxnRef;
        const responseCode = verify.vnp_ResponseCode;

        // console.log(verify)
        if (!verify.isSuccess) {
            // console.log("Chạy vào đây")
            await Order.updateOne(
                { _id: orderId },
                { deleted: true });
            return res.json({ code: 400, orderId: orderId, message: verify.message });
        }


        if (responseCode === "00") {
            const order = await Order.findOne({ _id: orderId });

            if (order) {
                for (const item of order.products) {
                    await Product.updateOne(
                        { _id: item.product_id },
                        { $inc: { stock: -item.quantity, sold: item.quantity } }
                    );
                }

                await Cart.updateOne(
                    { user_id: order.user_id },
                    { $set: { products: [] } }
                );
            }

            const cartDetail = await getCartHelper(req.user._id)

            res.json({
                code: 200,
                message: "Thanh toán và trừ kho thành công!",
                orderId: orderId,
                cartDetail: cartDetail
            });
        }
        else {
            // console.log("Chạy vào đây nhé")
            await Order.updateOne(
                { _id: orderId },
                { deleted: true });
            res.json({
                code: 400,
                message: "Thanh toán thất bại!",
                responseCode: responseCode
            });
        }
    } catch (error) {
        res.json({ code: 400, message: "Đã xảy ra lỗi!" });
    }
};

// [PATCH] :/checkout/cancel/orderId
module.exports.cancel = async (req, res) => {
    try {
        const orderId = req.params.orderId
        // const requireEdit = ["finish", "cancel"]
        const order = await Order.findOne({
            _id: orderId,
            deleted: false
        })
        // console.log(order.status)
        if (order.status !== "initial") {
            return res.json({
                code: 400,
                message: "Đơn hàng đã được xử lý! Không thể hủy!",
            })
        }

        // console.log(req.body.status)

        for (const item of order.products) {
            await Product.updateOne(
                { _id: item.product_id },
                { $inc: { stock: item.quantity, sold: -item.quantity } }
            );
        }

        await Order.updateOne({
            _id: orderId,
            deleted: false
        }, {
            status: "cancel"
        })
        res.json({
            code: 200,
            message: "Hủy đơn hàng thành công!",
            // orders: orders
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};