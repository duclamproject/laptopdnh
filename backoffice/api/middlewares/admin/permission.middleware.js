module.exports.checkPermission = (permission) => {
    return (req, res, next) => {
        const permissions = req.role.permissions;

        // console.log(permission)
        // console.log(permissions)

        if (permissions.includes(permission)) {
            next();
        } else {
            return res.json({
                code: 403,
                message: "Bạn không có quyền thực hiện hành động này!"
            });
        }
    };
};