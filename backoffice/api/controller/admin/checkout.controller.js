const Order = require("../../models/order.model")
const Product = require("../../models/product.model")

module.exports.index = async (req, res) => {
    try {
        // const user = req.user
        // const role = req.role
        // console.log(user, role)
        const orders = await Order.find({
            deleted: false
        }).sort({ position: "desc" })
        res.json({
            code: 200,
            message: "Lấy đơn hàng thành công!",
            orders: orders
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
}

module.exports.edit = async (req, res) => {
    try {
        const orderId = req.params.orderId
        const order = await Order.findOne({
            _id: orderId,
            deleted: false
        })
        // console.log(order.status)
        if (order.status == "finish" || order.status == "cancel") {
            return res.json({
                code: 400,
                message: "Đơn hàng đã được xử lý! Không thể chỉnh sửa!",
            })
        }

        console.log(req.body.status)

        if (req.body.status == "cancel") {
            for (const item of order.products) {
                await Product.updateOne(
                    { _id: item.product_id },
                    { $inc: { stock: item.quantity, sold: -item.quantity } }
                );
            }
        }

        await Order.updateOne({
            _id: orderId,
            deleted: false
        }, req.body)
        res.json({
            code: 200,
            message: "Chỉnh sửa đơn hàng thành công!",
            // orders: orders
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
}

module.exports.changeMulti = async (req, res) => {
    const { type, ids } = req.body;
    const requireEdit = ["finish", "cancel"]
    const requireDelete = ["finish", "delivering", "processing"]

    try {
        const orders = await Order.find(
            {
                _id: { $in: ids },
                deleted: false
            }
        );

        if (type !== "delete-all") {
            const orderProcessed = orders.some(order => requireEdit.includes(order.status));
            if (orderProcessed) {
                return res.json({
                    code: 400,
                    message: "Có đơn hàng đã hoàn thành hoặc đã hủy!"
                });
            }
        } else {
            const orderProcessing = orders.some(order => requireDelete.includes(order.status));
            if (orderProcessing) {
                return res.json({
                    code: 400,
                    message: "Có đơn hàng đang trong quá trình xử lý hoặc đã hoàn thành! Không thể xóa."
                });
            }
        }

        switch (type) {
            case "initial":
            case "processing":
            case "delivering":
            case "finish":
            case "cancel":
                if (type === "cancel") {
                    for (const order of orders) {
                        if (order.status !== "finish") {
                            for (const item of order.products) {
                                await Product.updateOne(
                                    { _id: item.product_id },
                                    { $inc: { stock: item.quantity, sold: -item.quantity } }
                                );
                            }
                        }
                    }
                }
                await Order.updateMany(
                    { _id: { $in: ids } },
                    { $set: { status: type } }
                );
                break;

            case "COD":
            case "VNPAY":
                await Order.updateMany(
                    { _id: { $in: ids } },
                    { $set: { paymentMethod: type } }
                );
                break;

            case "delete-all":
                for (const order of orders) {
                    if (order.status == "initial") {
                        for (const item of order.products) {
                            await Product.updateOne(
                                { _id: item.product_id },
                                { $inc: { stock: item.quantity, sold: -item.quantity } }
                            );
                        }
                    }
                }
                await Order.updateMany(
                    { _id: { $in: ids } },
                    { $set: { deleted: true } }
                );
                break;

            default:
                return res.json({
                    code: 400,
                    message: "Hành động không hợp lệ!"
                });
        }

        return res.json({
            code: 200,
            message: `Chỉnh sửa thành công ${ids.length} đơn hàng!`
        });

    } catch (error) {
        console.error(error);
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi hệ thống!"
        });
    }
};

module.exports.delete = async (req, res) => {
    try {
        // console.log("Chạy 123")
        const orderId = req.params.orderId
        const requireDelete = ["finish", "delivering", "processing"]
        const order = await Order.findOne({
            _id: orderId,
            deleted: false
        })

        // console.log(order.status)

        const orderProcessing = requireDelete.includes(order.status)
        if (orderProcessing) {
            return res.json({
                code: 400,
                message: "Đơn hàng đã được xử lý! Không thể xóa!",
            })
        }

        if (order.status == "initial") {
            for (const item of order.products) {
                await Product.updateOne(
                    { _id: item.product_id },
                    { $inc: { stock: item.quantity, sold: -item.quantity } }
                );
            }
        }

        await Order.updateOne({
            _id: orderId,
            deleted: false
        }, {
            deleted: true
        })
        return res.json({
            code: 200,
            message: "Xóa đơn hàng thành công!",
            // orders: orders
        })

    } catch (error) {
        console.log(error)
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
}