const Order = require("../../models/order.model")
const Product = require("../../models/product.model")
const Account = require("../../models/account.model")
const ProductCategory = require("../../models/product-category.model")
const productsHelper = require("../../../helpers/products");

module.exports.index = async (req, res) => {
    try {
        // Data Chart
        const orders = await Order.find({
            deleted: false,
            status: { $nin: ["initial", "cancel"] }
        });

        const data = orders.reduce((acc, order) => {
            // const date = new Date(order.createdAt).toISOString().split('T')[0];
            const day = new Date(order.createdAt);
            const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;

            if (!acc[date]) {
                acc[date] = { date: date, totalRevenue: 0, totalProducts: 0 };
            }
            order.products.forEach(item => {
                const priceAfterDiscount = item.price * (1 - (item.discountPercentage / 100));
                acc[date].totalRevenue += priceAfterDiscount * item.quantity;
                acc[date].totalProducts += item.quantity;
            });

            return acc;
        }, {});

        const dataChart = Object.values(data).sort((a, b) => {
            return new Date(a.date) - new Date(b.date);
        });

        // Data Field
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const countOrdersToday = await Order.countDocuments({
            createdAt: { $gte: startOfDay, $lte: endOfDay },
            deleted: false,
            status: { $ne: "cancel" }
        });
        const countProducts = await Product.countDocuments({
            deleted: false
        });
        const countProductCategory = await ProductCategory.countDocuments({
            deleted: false
        });
        const countAccounts = await Account.countDocuments({
            deleted: false
        });

        const objectFieldDetail = {
            products: countProducts,
            productCategory: countProductCategory,
            accounts: countAccounts,
            orders: countOrdersToday
        }

        // Product New
        const productsNew = await Product.find({
            deleted: false,
            status: "active",
            stock: { $gt: 0 }
        })
            .limit(16)
            .sort({ sold: "desc" }).lean();
        const newProductsNew = productsHelper.priceNewProducts(productsNew);

        // console.log(productsNew)

        res.json({
            code: 200,
            message: "Lấy dữ liệu thành công!",
            dataChart: dataChart,
            objectFieldDetail: objectFieldDetail,
            productsNew: newProductsNew
        });

    } catch (error) {
        console.log(error);
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        });
    }
};

module.exports.statistical = async (req, res) => {
    try {
        const { startDate, endDate } = req.body;

        const query = {
            deleted: false,
            status: { $nin: ["initial", "cancel"] }
        };

        if (startDate && endDate) {
            query.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
            };
        }


        // console.log(query)

        const orders = await Order.find(query);

        let totalRevenue = 0;
        let totalProducts = 0;

        orders.forEach(order => {
            order.products.forEach(item => {
                const priceAfterDiscount = item.price * (1 - (item.discountPercentage / 100));
                totalRevenue += priceAfterDiscount * item.quantity;
                totalProducts += item.quantity;
            });
        });

        const data = {
            totalOrders: orders.length,
            totalRevenue: Math.round(totalRevenue),
            totalProducts: totalProducts
        }

        // console.log(data)

        res.json({
            code: 200,
            message: "Lấy chi tiết thống kê thành công!",
            data: data
        });
    } catch (error) {
        console.log(error);
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        });
    }
};