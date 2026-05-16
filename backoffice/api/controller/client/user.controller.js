const md5 = require("md5");
const User = require("../../models/user.model");
const ForgotPassword = require("../../models/forgot-password.model");
const Cart = require("../../models/cart.model")
const generateHelper = require("../../../helpers/generate");
const sendMailHelper = require("../../../helpers/sendMail");

// [POST] /user/register
module.exports.register = async (req, res) => {
    try {
        const existEmail = await User.findOne({
            email: req.body.email,
            deleted: false,
        });
        if (!existEmail) {
            const countUsers = await User.countDocuments();
            req.body.position = parseInt(countUsers + 1);
            req.body.password = md5(req.body.password);
            const user = new User({
                fullName: req.body.fullName,
                email: req.body.email,
                phone: req.body.phone,
                password: req.body.password,
                position: req.body.position,
                tokenUser: generateHelper.generateRandomString(50),
            });

            await user.save();

            res.json({
                code: 200,
                message: "Đăng ký thành công!",
            });
        } else {
            res.json({
                code: 400,
                message: "Email đã tồn tại, đăng ký thất bại!",
            });
        }
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        });
    }
};

// [POST] /user/login
module.exports.login = async (req, res) => {
    try {
        // console.log("login")
        const user = await User.findOne({
            email: req.body.email,
            status: "active",
            deleted: false,
        });

        if (!user) {
            res.json({
                code: 400,
                message: `Không tồn tại email ${req.body.email} hoặc tài khoản của bạn đã bị khóa!`,
            });
            return;
        }

        if (user.password != md5(req.body.password)) {
            res.json({
                code: 400,
                message: "Sai mật khẩu!",
            });
            return;
        }

        let cart = await Cart.findOne({ user_id: user._id });
        if (!cart) {
            cart = new Cart({
                user_id: user._id,
                products: []
            });
            await cart.save();
        }

        res.json({
            code: 200,
            message: "Đăng nhập thành công!",
            infoUser: user,
            infoCart: cart
        });
    } catch (error) {
        console.log(error)
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        });
    }
};

// [POST] /user/password/forgot
module.exports.forgotPassword = async (req, res) => {
    try {
        const email = req.body.email;
        const user = await User.findOne({
            email: email,
            deleted: false,
        });

        if (!user) {
            return res.json({
                code: 400,
                message: "Email không tồn tại!",
            });
        }

        const otp = generateHelper.generateRandomNumber(8);
        const timeExpire = 5;

        const objectForgotPassword = {
            email: email,
            otp: otp,
            expireAt: Date.now() + timeExpire * 60 * 1000,
        };
        // console.log(objectForgotPassword);

        const forgotPassword = new ForgotPassword(objectForgotPassword);
        await forgotPassword.save();

        // Gửi OTP qua cho user
        const subject = "Mã OTP để xác minh lấy lại mật khẩu";
        const html = `
            <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
            <div style="max-width: 500px; margin: auto; background: #ffffff; border-radius: 8px; overflow: hidden;">
                <div style="background-color: #4CAF50; color: white; text-align: center; padding: 15px;">
                    <h2 style="margin: 0;">Xác minh tài khoản</h2>
                </div>
                <div style="padding: 20px; text-align: center;">
                    <p style="font-size: 16px; color: #333;">
                        Bạn vừa yêu cầu <b>đặt lại mật khẩu</b>.
                    </p>
                    <p style="font-size: 16px; color: #333;">
                        Vui lòng sử dụng mã OTP bên dưới để tiếp tục:
                    </p>
                    <div style="font-size: 28px; letter-spacing: 5px; font-weight: bold; color: #4CAF50; margin: 20px 0;">
                        ${otp}
                    </div>
                    <p style="font-size: 14px; color: #666;">
                        Mã này sẽ hết hạn sau <b>${timeExpire} phút</b>.
                    </p>
                    <p style="font-size: 14px; color: #999;">
                        Lưu ý: Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.
                    </p>
                </div>
                <div style="background-color: #f9f9f9; text-align: center; padding: 10px; font-size: 12px; color: #e28080ff;">
                    © 2026 DNHShop. All rights reserved.
                </div>
            </div>
            </div>
        `;
        sendMailHelper.sendMail(email, subject, html);
        res.json({
            code: 200,
            message: "Đã gửi mã OTP qua email!",
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        });
    }
};

// [POST] /user/password/otp
module.exports.otpPassword = async (req, res) => {
    try {
        const email = req.body.email;
        const otp = req.body.otp;

        const record = await ForgotPassword.findOne({
            email: email,
            otp: otp,
        });
        if (!record) {
            res.json({
                code: 400,
                message: "OTP không chính xác hoặc đã hết hạn!",
            });
            return;
        }

        const user = await User.findOne({
            email: email,
        });
        const tokenUser = user.tokenUser;
        res.cookie("tokenUser", tokenUser);

        res.json({
            code: 200,
            message: "Xác thực thành công!",
            tokenUser: tokenUser,
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [POST] /user/password/reset
module.exports.resetPassword = async (req, res) => {
    try {
        const tokenUser = req.user.tokenUser;
        const password = req.body.password;

        const user = await User.findOne({
            tokenUser: tokenUser,
        });

        if (md5(password) === user.password) {
            res.json({
                code: 400,
                message: "Vui lòng đặt lại mật khẩu khác với mật khẩu cũ!",
            });
            return;
        }

        await User.updateOne({ tokenUser: tokenUser }, { password: md5(password) });
        const cart = await Cart.findOne({
            user_id: user._id
        })
        res.json({
            code: 200,
            message: "Đặt lại mật khẩu thành công!",
            cartId: cart._id
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [GET] /user/info-user
module.exports.detail = async (req, res) => {
    try {
        res.json({
            code: 200,
            message: "Lấy chi tiết người dùng thành công!",
            infoUser: req.user,
            infoCart: req.cart
        });
    } catch (error) {
        res.json({
            code: 400,
            message: "Đã xảy ra lỗi!",
        })
    }
};

// [PATCH] /user/edit
module.exports.edit = async (req, res) => {
    // console.log(req.body)
    const id = req.user.id;
    if (req.body.password) {
        req.body.password = md5(req.body.password);
    } else {
        delete req.body.password;
    }
    await User.updateOne({ _id: id }, req.body);
    const record = await User.findOne({ _id: id }).select("-password");
    res.json(
        {
            code: 200,
            message: "Cập nhật thông tin người dùng thành công!",
            record: record
        }
    )
};
