const md5 = require("md5");
const Account = require("../../models/account.model");
const Role = require("../../models/role.model");
const generateHelper = require("../../../helpers/generate")
module.exports.index = async (req, res) => {
    try {
        const find = {
            deleted: false,
        };
        const records = await Account.find(find).select("-password -token").sort({ position: "desc" }).lean();
        for (const record of records) {
            const role = await Role.findOne({
                _id: record.role_id,
                deleted: false,
            }).lean();
            record.role = role;
        }

        // console.log(records)
        res.json({
            code: 200,
            pageTitle: "Danh sách tài khoản",
            records: records,
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};
module.exports.create = async (req, res) => {
    const find = {
        deleted: false,
    };
    const roles = await Role.find(find);
    res.json({
        code: 200,
        pageTitle: "Tạo mới tài khoản",
        roles: roles,
    })
};
module.exports.createPost = async (req, res) => {
    try {
        const emailExist = await Account.findOne({
            email: req.body.email,
            deleted: false,
        });

        if (emailExist) {
            res.json(
                {
                    code: 400,
                    message: `Email ${req.body.email} đã được sử dụng!`
                }
            )
        } else {
            if (!req.body.position || req.body.position == "") {
                const countAccounts = await Account.countDocuments();
                req.body.position = parseInt(countAccounts + 1);
            } else {
                req.body.position = parseInt(req.body.position);
            }
            req.body.password = md5(req.body.password);
            req.body.token = generateHelper.generateRandomString(30);
            const newRecord = new Account(req.body);
            await newRecord.save();
            res.json(
                {
                    code: 200,
                    message: "Tạo tài khoản thành công!",
                    account: newRecord
                }
            )
        }
    } catch (error) {
        console.log(error)
        res.json(
            {
                code: 400,
                message: "Đã xảy ra lỗi!"
            }
        )
    }
};
module.exports.edit = async (req, res) => {
    try {
        const find = {
            _id: req.params.id,
            deleted: false,
        };
        const data = await Account.findOne(find);
        const roles = await Role.find({
            deleted: false,
        });
        res.json({
            code: 200,
            pageTitle: "Chỉnh sửa sản phẩm",
            account: data,
            roles: roles,
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};
module.exports.editPatch = async (req, res) => {
    try {
        if (req.body.password) {
            req.body.password = md5(req.body.password);
        } else {
            delete req.body.password;
        }
        const emailExist = await Account.findOne({
            _id: { $ne: req.params.id },
            email: req.body.email,
            deleted: false,
        });
        if (emailExist) {
            res.json(
                {
                    code: 400,
                    message: `Email ${req.body.email} đã được sử dụng!`
                }
            )
        } else {
            await Account.updateOne(
                {
                    _id: req.params.id,
                },
                req.body
            );
            const record = await Account.findOne({
                _id: req.params.id
            }).select("-password")
            const record_role = await Role.findOne({
                _id: record.role_id
            })
            res.json(
                {
                    code: 200,
                    message: "Cập nhật tài khoản thành công!",
                    record: record,
                    record_role: record_role
                }
            )
        }
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};
module.exports.detail = async (req, res) => {
    try {
        const find = {
            _id: req.params.id,
            deleted: false,
        };
        const record = await Account.findOne(find).select("-password -token");
        const record_role = await Role.findOne({
            _id: record.role_id,
            deleted: false,
        });
        res.json({
            code: 200,
            pageTitle: record.fullName,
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
module.exports.delete = async (req, res) => {
    try {
        await Account.updateOne({ _id: req.params.id }, { deleted: true })
        res.json({
            code: 200,
            message: "Xóa tài khoản thành công!"
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
}
module.exports.changeMulti = async (req, res) => {
    const type = req.body.type;
    const ids = req.body.ids;

    switch (type) {
        case "active":
            await Account.updateMany(
                { _id: { $in: ids } },
                { $set: { status: "active" } },
                { multi: true }
            );
            return res.json({
                code: 200,
                message: `Cập nhập trạng thái thành công ${ids.length} tài khoản!`
            });
        case "inactive":
            await Account.updateMany(
                { _id: { $in: ids } },
                { $set: { status: "inactive" } },
                { multi: true }
            );
            return res.json({
                code: 200,
                message: `Cập nhập trạng thái thành công ${ids.length} tài khoản!`
            });
        case "delete-all":
            await Account.updateMany(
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
                message: `Đã xóa thành công ${ids.length} tài khoản!`
            });
        default:
            return res.json({
                code: 400,
                message: `Đã xảy ra lỗi`
            });
    }
};