const Product = require("../../models/product.model");
const ProductCategory = require("../../models/product-category.model");
const productsHelper = require("../../../helpers/products");

module.exports.index = async (req, res) => {
    try {
        const products = await Product.find({
            deleted: false,
            status: "active",
            stock: { $gt: 0 }
        }).sort({ position: "desc" }).select("_id title thumbnail discountPercentage slug ram storage price");
        const newProducts = productsHelper.priceNewProducts(products);
        const productCategory = await ProductCategory.find({
            status: "active",
            deleted: false
        }).select("_id title thumbnail slug")

        res.json({
            code: 200,
            message: "Lấy sản phẩm thành công!",
            pageTitle: "Trang danh sách sản phẩm",
            products: newProducts,
            productCategory: productCategory
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

module.exports.detail = async (req, res) => {
    try {
        const find = {
            deleted: false,
            slug: req.params.slugProduct,
            status: "active",
        };
        const product = await Product.findOne(find);
        if (product.product_category_id) {
            const category = await ProductCategory.findOne({
                _id: product.product_category_id,
                status: "active",
                deleted: false,
            });
            product.category = category;
        }
        product.priceNew = productsHelper.priceNewProduct(product);
        res.json({
            code: 200,
            message: "Lấy chi tiết sản phẩm thành công!",
            pageTitle: product.title,
            product: product,
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

module.exports.category = async (req, res) => {
    try {
        let result = []
        const categories = await ProductCategory.find({
            status: "active",
            deleted: false
        }).select("_id title thumbnail slug")

        for (const category of categories) {
            const categoryTitle = await ProductCategory.findOne({
                _id: category._id
            }).select("title")
            const products = await Product.find({
                product_category_id: category._id,
                status: "active",
                featured: "1",
                deleted: false,
                stock: { $gt: 0 }
            }).limit(12).sort({ position: "desc" }).select("_id title thumbnail discountPercentage slug ram storage price")
            result.push({
                "categoryTitle": categoryTitle.title,
                "products": products
            })
        }

        const finalResult = result.filter(item => item.products.length > 0)

        res.json({
            code: 200,
            message: "Lấy sản phẩm theo danh mục thành công!",
            categories: finalResult,
            categoriesList: categories
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// module.exports.category = async (req, res) => {
//     try {
//         const categories = await ProductCategory.find({
//             status: "active",
//             deleted: false
//         }).select("title")

//         const result = await Promise.all(categories.map(async (category) => {
//             const products = await Product.find({
//                 product_category_id: category._id,
//                 status: "active",
//                 deleted: false
//             })
//                 .limit(8)
//                 .sort({ position: "desc" })
//             return {
//                 categoryTitle: category.title,
//                 categoryId: category._id,
//                 products: products
//             };
//         }));

//         const finalResult = result.filter(item => item.products.length > 0);

//         res.json({
//             code: 200,
//             message: "Lấy sản phẩm theo danh mục thành công!",
//             category: finalResult
//         });
//     } catch (error) {
//         res.json({
//             code: 400,
//             message: "Đã xảy ra lỗi!",
//         });
//     }
// };

module.exports.productCategory = async (req, res) => {
    try {
        const categoryRecord = await ProductCategory.findOne({
            slug: req.params.slugCategory,
        });

        let products = await Product.find({
            product_category_id: categoryRecord.id,
            deleted: false,
            status: "active",
            stock: { $gt: 0 }
        }).sort({ position: "desc" });

        const newProducts = productsHelper.priceNewProducts(products);

        res.json({
            code: 200,
            message: "Lấy sản phẩm theo danh mục thành công!",
            products: newProducts,
            categoryTitle: categoryRecord.title
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

module.exports.optionsFilter = async (req, res) => {
    try {
        const { sort, priceRange, laptopType } = req.query;
        let find = {
            deleted: false,
            status: "active",
            stock: { $gt: 0 }
        };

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

module.exports.optionsFilterProductCategory = async (req, res) => {
    try {
        const slugCategory = req.params.slugCategory;
        // console.log(slugCategory)
        const { sort, priceRange, laptopType } = req.query;
        const category = await ProductCategory.findOne({
            slug: slugCategory,
        })

        // console.log(category)
        let find = {
            product_category_id: category._id,
            deleted: false,
            status: "active"
        };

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
            message: "Lọc sản phẩm theo danh mục thành công!",
            products: newProducts
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        });
    }
};

// module.exports.optionsFilterProductCategory = async (req, res) => {
//     try {
//         const slugCategory = req.params.slugCategory;
//         const { sort, priceRange, laptopType } = req.query;

//         // LỖI 1: Phải dùng .findOne()
//         const category = await ProductCategory.findOne({
//             slug: slugCategory,
//             deleted: false,
//             status: "active"
//         });

//         // Kiểm tra nếu không thấy danh mục thì thoát sớm
//         if (!category) {
//             return res.json({
//                 code: 404,
//                 message: "Không tìm thấy danh mục này!"
//             });
//         }

//         let find = {
//             product_category_id: category._id, // LỖI 2: Đảm bảo lấy được ID từ category vừa tìm
//             deleted: false,
//             status: "active"
//         };

//         // Logic filter laptopType (Giữ nguyên vì bạn viết đúng rồi)
//         if (laptopType) {
//             const typeArray = laptopType.split(",");
//             find.laptopType = { $in: typeArray };
//         }

//         // Logic filter giá (Giữ nguyên)
//         if (priceRange) {
//             switch (priceRange) {
//                 case '6tr': find.price = { $lt: 6000000 }; break;
//                 case '6tr-10tr': find.price = { $gte: 6000000, $lte: 10000000 }; break;
//                 case '10tr-20tr': find.price = { $gte: 10000000, $lte: 20000000 }; break;
//                 case '20tr-40tr': find.price = { $gte: 20000000, $lte: 40000000 }; break;
//                 case '40tr': find.price = { $gt: 40000000 }; break;
//             }
//         }

//         // Logic Sort (Giữ nguyên)
//         let sortQuery = { position: "desc" };
//         if (sort) {
//             switch (sort) {
//                 case 'price-desc': sortQuery = { price: "desc" }; break;
//                 case 'price-asc': sortQuery = { price: "asc" }; break;
//                 case 'discount': sortQuery = { discountPercentage: "desc" }; break;
//                 case 'best-seller': sortQuery = { sold: "desc" }; break;
//             }
//         }

//         const products = await Product.find(find)
//             .sort(sortQuery)
//             .select("_id title thumbnail discountPercentage slug ram storage price");

//         const newProducts = productsHelper.priceNewProducts(products);

//         res.json({
//             code: 200,
//             message: "Lọc sản phẩm theo danh mục thành công!",
//             products: newProducts,
//             categoryTitle: category.title // Trả thêm cái này về cho FE hiển thị
//         });
//     } catch (error) {
//         console.log(error); // Nên log lỗi ra console để debug cho dễ Đức nhé
//         res.json({
//             code: 400,
//             message: "Đã xảy ra lỗi!"
//         });
//     }
// };