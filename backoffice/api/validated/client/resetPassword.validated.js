module.exports.resetPassword = async (req, res, next) => {
    const { password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
        return res.json({
            code: 400,
            message: "Mật khẩu không trùng khớp, vui lòng kiểm tra lại!",
        });
    }

    return next();
};