const Product = require("../../models/product.model");
const productsHelper = require("../../../helpers/products");

// [GET] /search?keyword
module.exports.index = async (req, res) => {
    try {
        const keyword = req.query.keyword;
        // console.log(keyword)

        let products = [];

        if (keyword) {
            const regex = new RegExp(keyword, "i");

            products = await Product.find({
                title: regex,
                deleted: false,
                status: "active"
            }).select("_id title thumbnail price discountPercentage slug ram storage").limit(8);
        }

        const newProducts = productsHelper.priceNewProducts(products);

        res.json({
            code: 200,
            message: "Tìm kiếm thành công!",
            products: newProducts
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

module.exports.optionsFilter = async (req, res) => {
    try {
        const { keyword, sort, priceRange, laptopType } = req.query;
        let find = {
            deleted: false,
            status: "active"
        };
        if (keyword) {
            const regex = new RegExp(keyword, "i");

            find.title = regex
        }

        if (laptopType) {
            const typeArray = laptopType.split(",");
            find.laptopType = { $in: typeArray };
        }

        if (priceRange) {
            switch (priceRange) {
                case '6tr':
                    find.price = { $lt: 6000000 };
                    break;
                case '6tr-10tr':
                    find.price = { $gte: 6000000, $lte: 10000000 };
                    break;
                case '10tr-20tr':
                    find.price = { $gte: 10000000, $lte: 20000000 };
                    break;
                case '20tr-40tr':
                    find.price = { $gte: 20000000, $lte: 40000000 };
                    break;
                case '40tr':
                    find.price = { $gt: 40000000 };
                    break;
                default:
                    break;
            }
        }

        let sortQuery = { position: "desc" };
        if (sort) {
            switch (sort) {
                case 'new':
                    sortQuery = { position: "desc" };
                    break;
                case 'price-desc':
                    sortQuery = { price: "desc" };
                    break;
                case 'price-asc':
                    sortQuery = { price: "asc" };
                    break;
                case 'discount':
                    sortQuery = { discountPercentage: "desc" };
                    break;
                case 'best-seller':
                    sortQuery = { sold: "desc" };
                    break;
                default:
                    break;
            }
        }

        const products = await Product.find(find)
            .sort(sortQuery)
            .select("_id title thumbnail discountPercentage slug ram storage price");

        const newProducts = productsHelper.priceNewProducts(products);

        res.json({
            code: 200,
            message: "Lọc sản phẩm thành công!",
            products: newProducts
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        });
    }
};