const md5 = require("md5");
const Accounts = require("../../models/account.model");
// module.exports.login = async (req, res) => {
//     if (req.cookies.token) {
//         const user = await Accounts.findOne({
//             token: req.cookies.token,
//         });
//         if (user) {
//             res.redirect(`${systemConfig.prefixAdmin}/dashboard`);
//             return;
//         }
//     }
//     res.render("admin/pages/auth/login.pug", {
//         pageTitle: "Trang đăng nhập",
//     });
// };

module.exports.loginPost = async (req, res) => {
    try {
        const email = req.body.email;
        const password = req.body.password;
        const user = await Accounts.findOne({
            email: email,
            deleted: false,
        });
        if (!user) {
            return res.json({
                code: 400,
                message: `Không tồn tại tài khoản có ${email}!`,
            });
        }
        if (md5(password) != user.password) {
            return res.json({
                code: 400,
                message: "Sai mật khẩu!",
            });
        }
        if (user.status == "inactive") {
            return res.json({
                code: 400,
                message: "Tài khoản bị khóa!",
            });
        }
        res.cookie("token", user.token);
        res.json({
            code: 200,
            message: "Đăng nhập thành công!",
            token: user.token
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        });
    }
};

module.exports.logout = async (req, res) => {
    try {
        res.clearCookie("token");
        res.json({
            code: 200,
            message: "Đăng xuất thành công!"
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đăng xuất thành công!"
        });
    }
};
