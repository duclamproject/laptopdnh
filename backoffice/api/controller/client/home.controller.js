const Product = require("../../models/product.model");
const ProductCategory = require("../../models/product-category.model")
const productsHelper = require("../../../helpers/products");
module.exports.index = async (req, res) => {
    const find = {
        deleted: false,
        featured: "1",
        status: "active",
        stock: { $gt: 0 }
    };
    const productsFeatured = await Product.find(find)
        .sort({ price: "desc" })
        .limit(16);
    const newProductsFeatured = productsHelper.priceNewProducts(productsFeatured);

    const productsNew = await Product.find({
        deleted: false,
        status: "active",
        stock: { $gt: 0 }
    })
        .limit(20)
        .sort({ position: "desc" });
    const newProductsNew = productsHelper.priceNewProducts(productsNew);

    const productCategory = await ProductCategory.find({
        status: "active",
        deleted: false
    })

    res.json({
        code: 200,
        message: "Lấy trang chủ thành công!",
        pageTitle: "Trang chủ",
        productsFeatured: newProductsFeatured,
        productsNew: newProductsNew,
        productCategory: productCategory
    })
};
