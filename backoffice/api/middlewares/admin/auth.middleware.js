const Accounts = require("../../models/account.model");
const Role = require("../../models/role.model");

module.exports.requireAuth = async (req, res, next) => {
    if (req.headers.authorization) {
        const token = req.headers.authorization.split(" ")[1];
        const user = await Accounts.findOne({
            token: token,
            deleted: false,
        }).select("-password");
        if (!user) {
            res.json({
                code: 401,
                message: "Token không hợp lệ!",
            });
        } else {
            const role = await Role.findOne({
                _id: user.role_id,
                deleted: false,
            }).select("title permissions");

            req.user = user;
            req.role = role;
            next();
        }
    } else {
        res.json({
            code: 400,
            message: "Vui lòng gửi kèm theo token!"
        })
    }
};
