const ProductCategory = require("../../models/product-category.model");
module.exports.index = async (req, res) => {
    try {
        const find = {
            deleted: false,
        };
        const record = await ProductCategory.find(find).sort({ position: "desc" });

        res.json({
            status: 200,
            message: "Lấy danh mục sản phẩm thành công!",
            pageTitle: "Danh mục sản phẩm",
            productCategory: record,
        })
    } catch (error) {
        console.log(error)
        res.json({
            status: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};
module.exports.create = async (req, res) => {
    try {
        if (req.body.position == "") {
            const countProducts = await ProductCategory.countDocuments();
            req.body.position = parseInt(countProducts + 1);
        } else {
            req.body.position = parseInt(req.body.position);
        }
        const record = new ProductCategory(req.body);
        await record.save();
        res.json({
            code: 200,
            message: "Tạo mới danh mục thành công!",
            record: record
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};


module.exports.edit = async (req, res) => {
    const id = req.params.id;
    try {
        req.body.position = parseInt(req.body.position);
        await ProductCategory.updateOne({ _id: id }, req.body);
        res.json({
            code: 200,
            message: "Cập nhật danh mục sản phẩm thành công!"
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};

module.exports.changeMulti = async (req, res) => {
    const type = req.body.type;
    const ids = req.body.ids;

    switch (type) {
        case "active":
            await ProductCategory.updateMany(
                { _id: { $in: ids } },
                { $set: { status: "active" } },
                { multi: true }
            );
            return res.json({
                code: 200,
                message: `Cập nhập trạng thái thành công ${ids.length} danh mục!`
            });
        case "inactive":
            await ProductCategory.updateMany(
                { _id: { $in: ids } },
                { $set: { status: "inactive" } },
                { multi: true }
            );
            return res.json({
                code: 200,
                message: `Cập nhập trạng thái thành công ${ids.length} danh mục!`
            });
        case "delete-all":
            await ProductCategory.updateMany(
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
                message: `Đã xóa thành công ${ids.length} danh mục!`
            });
        default:
            return res.json({
                code: 400,
                message: `Đã xảy ra lỗi`
            });
    }
};


module.exports.delete = async (req, res) => {
    try {
        const id = req.params.id
        await ProductCategory.updateOne({
            _id: id
        }, {
            deleted: true
        })
        res.json({
            code: 200,
            message: "Xóa danh mục thành công!"
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
}