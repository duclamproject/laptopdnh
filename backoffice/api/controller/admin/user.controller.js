const User = require("../../models/user.model")
const Order = require("../../models/order.model")

module.exports.index = async (req, res) => {
    try {
        // const user = req.user
        // const role = req.role
        // console.log(user, role)
        const users = await User.find({
            deleted: false
        }).sort({ position: "desc" })
        res.json({
            code: 200,
            message: "Lấy danh sách người dùng thành công!",
            users: users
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
        const userId = req.params.userId
        const status = req.params.status

        await User.updateOne({
            _id: userId,
            deleted: false
        }, {
            status: status
        })

        res.json({
            code: 200,
            message: "Chỉnh sửa trạng thái tài khoản người dùng thành công!",
        })

    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
}

module.exports.changeMulti = async (req, res) => {
    const type = req.body.type;
    const ids = req.body.ids;

    switch (type) {
        case "active":
            await User.updateMany(
                { _id: { $in: ids } },
                { $set: { status: "active" } },
                { multi: true }
            );
            return res.json({
                code: 200,
                message: `Cập nhập trạng thái thành công ${ids.length} tài khoản người dùng!`
            });
        case "inactive":
            await User.updateMany(
                { _id: { $in: ids } },
                { $set: { status: "inactive" } },
                { multi: true }
            );
            return res.json({
                code: 200,
                message: `Cập nhập trạng thái thành công ${ids.length} tài khoản người dùng!`
            });
        case "delete-all":
            await User.updateMany(
                { _id: { $in: ids } },
                {
                    deleted: true,
                }
            );
            return res.json({
                code: 200,
                message: `Đã xóa thành công ${ids.length} tài khoản người dùng!`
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
        const userId = req.params.userId
        // console.log(userId)
        await User.updateOne({
            _id: userId,
            deleted: false
        }, {
            deleted: true
        })
        res.json({
            code: 200,
            message: "Xóa tài khoản người dùng thành công!",
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
}