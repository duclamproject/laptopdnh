const md5 = require("md5");
const Account = require("../../models/account.model");
const Role = require("../../models/role.model");
module.exports.index = async (req, res) => {
    // console.log(req.user)
    try {
        const find = {
            _id: req.user.id,
            deleted: false,
        };
        const record = await Account.findOne(find);
        const record_role = await Role.findOne({
            _id: record.role_id,
            deleted: false,
        });
        res.json({
            code: 200,
            messgame: "Lấy thông tin tài khoản thành công!",
            pageTitle: "Thông tin tài khoản",
            record: record,
            record_role: record_role,
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};
module.exports.edit = async (req, res) => {
    const roles = await Role.find({
        deleted: false,
    });
    const data = await Account.findOne({
        _id: req.user.id,
        deleted: false,
    });
    res.json({
        code: 200,
        pageTitle: "Chỉnh sửa tài khoản",
        account: data,
        roles: roles,
    })
};

module.exports.editPatch = async (req, res) => {
    // console.log(req.body)
    const id = req.user.id;
    if (req.body.password) {
        req.body.password = md5(req.body.password);
    } else {
        delete req.body.password;
    }
    const emailExist = await Account.findOne({
        _id: { $ne: req.user.id },
        email: req.body.email,
    });
    if (emailExist) {
        return res.json(
            {
                code: 400,
                message: `Email ${req.body.email} đã được sử dụng!`
            }
        )
    } else {
        await Account.updateOne({ _id: id }, req.body);
        const record = await Account.findOne({ _id: id }).select("-password");
        return res.json(
            {
                code: 200,
                message: "Cập nhật tài khoản thành công!",
                record: record
            }
        )
    }
};
