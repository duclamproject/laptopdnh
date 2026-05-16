const Role = require("../../models/role.model.js");
// const systemConfig = require("../../../config/system.js");
module.exports.index = async (req, res) => {
    try {
        let find = {
            deleted: false,
        };
        const records = await Role.find(find).sort({ position: "desc" });

        res.json(
            {
                code: 200,
                message: "Lấy nhóm quyền thành công!",
                pageTitle: "Nhóm quyền",
                records: records,
            }
        );
    } catch (error) {
        res.json(
            {
                code: 400,
                message: "Đã xảy ra lỗi!"
            }
        );
    }
};
module.exports.create = async (req, res) => {
    res.json({
        code: 200,
        pageTitle: "Tạo mới nhóm quyền",
    })
};
module.exports.createPost = async (req, res) => {
    try {
        if (!req.body.position || req.body.position == "") {
            const countRoles = await Role.countDocuments();
            req.body.position = parseInt(countRoles + 1);
        } else {
            req.body.position = parseInt(req.body.position);
        }
        const record = await new Role(req.body);
        await record.save();
        res.json({
            code: 200,
            message: "Tạo mới nhóm quyền thành công!",
            record: record
        })
    } catch (error) {
        console.log(error)
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};
module.exports.edit = async (req, res) => {
    const id = req.params.id;
    const find = {
        deleted: false,
        _id: id,
    };
    const data = await Role.findOne(find);
    res.json({
        pageTitle: "Sửa nhóm quyền",
        data: data,
    })
};
module.exports.editPatch = async (req, res) => {
    try {
        const id = req.params.id;
        await Role.updateOne({ _id: id }, req.body);
        res.json({
            code: 200,
            message: "Cập nhật nhóm quyền thành công!"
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
        await Role.updateOne({ _id: req.params.id }, { deleted: true })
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
        case "delete-all":
            await Role.updateMany(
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
                message: `Đã xóa thành công ${ids.length} nhóm quyền!`
            });
        default:
            return res.json({
                code: 400,
                message: `Đã xảy ra lỗi`
            });
    }
};

// premissions
module.exports.premissions = async (req, res) => {
    try {
        let find = {
            deleted: false,
        };
        const record = await Role.find(find);
        res.json({
            code: 200,
            pageTitle: "Phân quyền",
            record: record,
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};
module.exports.premissionsPatch = async (req, res) => {
    try {
        const permission = JSON.parse(req.body.permission);
        // console.log(permission)
        for (const element of permission) {
            await Role.updateOne(
                { _id: element.id },
                { permissions: element.permission }
            );
        }
        res.json({
            code: 200,
            message: "Cập nhật phân quyền thành công!"
        })
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!"
        })
    }
};
