const Product = require("../../models/product.model")
const filterStatusHelper = require("../../../helpers/filterStatus")
const searchHelper = require("../../../helpers/search")
const paginationHelper = require("../../../helpers/pagination")

module.exports.index = async (req, res) => {
    try {
        let find = {
            deleted: false,
        };
        const products = await Product.find(find).sort({ position: "desc" })
        res.json({
            code: 200,
            message: "Lấy danh sách sản phẩm thành công!",
            pageTitle: "Trang sản phẩm",
            products: products,
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        });
    }
};

module.exports.detail = async (req, res) => {
    try {
        const id = req.params.id
        const find = {
            _id: id,
            deleted: false
        }
        const product = await Product.findOne(find)
        res.json({
            code: 200,
            product
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Không tồn tại sản phẩm n!"
        })
    }
}

module.exports.create = async (req, res) => {
    try {
        const record = req.body;
        if (record.laptopType) {
            try {
                record.laptopType = JSON.parse(record.laptopType);
            } catch (error) {
                record.laptopType = [];
            }
        }
        if (!record.position || record.position == "") {
            const countProducts = await Product.countDocuments();
            record.position = parseInt(countProducts + 1);
        } else {
            record.position = parseInt(record.position);
        }
        if (record.price) {
            record.price = parseInt(record.price);
        }
        if (record.discountPercentage) {
            record.discountPercentage = parseInt(record.discountPercentage);
        }
        if (record.stock) {
            record.stock = parseInt(record.stock);
        }
        // console.log(record)
        const product = new Product(record)
        const data = await product.save()
        res.json({
            code: 200,
            mess: "Tạo mới sản phẩm thành công!",
            data: data
        })
    } catch (error) {
        console.log(error)
        res.json({
            code: 400,
            mess: "Tạo mới sản phẩm thất bại!"
        })
    }
}

module.exports.changeMulti = async (req, res) => {
    const type = req.body.type;
    const ids = req.body.ids;

    switch (type) {
        case "active":
            await Product.updateMany(
                { _id: { $in: ids } },
                { $set: { status: "active" } },
                { multi: true }
            );
            return res.json({
                code: 200,
                message: `Cập nhập trạng thái thành công ${ids.length} sản phẩm!`
            });
        case "inactive":
            await Product.updateMany(
                { _id: { $in: ids } },
                { $set: { status: "inactive" } },
                { multi: true }
            );
            return res.json({
                code: 200,
                message: `Cập nhập trạng thái thành công ${ids.length} sản phẩm!`
            });
        case "delete-all":
            await Product.updateMany(
                { _id: { $in: ids } },
                {
                    deleted: true,
                    // deletedBy: {
                    //     account_id: res.locals.user.id,
                    //     deletedAt: new Date(),
                    // },
                }
            );
            return res.json({
                code: 200,
                message: `Đã xóa thành công ${ids.length} sản phẩm!`
            });
        default:
            return res.json({
                code: 400,
                message: `Đã xảy ra lỗi`
            });
    }
};


module.exports.edit = async (req, res) => {
    try {
        const id = req.params.id;
        const newUpdate = req.body;
        if (newUpdate.laptopType) {
            try {
                newUpdate.laptopType = JSON.parse(newUpdate.laptopType);
            } catch (error) {
                newUpdate.laptopType = [];
            }
        }
        if (newUpdate.price) {
            newUpdate.price = parseInt(newUpdate.price);
        }
        if (newUpdate.discountPercentage) {
            newUpdate.discountPercentage = parseInt(newUpdate.discountPercentage);
        }
        if (newUpdate.stock) {
            newUpdate.stock = parseInt(newUpdate.stock);
        }

        let finalImages = [];
        if (newUpdate.imagesClt) {
            finalImages = JSON.parse(newUpdate.imagesClt);
        }

        if (req.body.images) {
            finalImages = [...finalImages, ...req.body.images];
        }

        newUpdate.images = finalImages;
        await Product.updateOne(
            {
                _id: id,
            },
            newUpdate
        );
        res.json({
            code: 200,
            message: "Chỉnh sửa sản phẩm thành công!",
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Chỉnh sửa sản phẩm thất bại!",
        });
    }
};

module.exports.delete = async (req, res) => {
    try {
        const id = req.params.id;

        await Product.updateOne(
            {
                _id: id,
            },
            {
                deleted: true,
                deletedAt: new Date(),
            }
        );
        res.json({
            code: 200,
            message: "Xóa sản phẩm thành công!",
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Xóa sản phẩm thất bại!",
        });
    }
};