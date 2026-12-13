import { changePasswordService, createUserService, deleteUserService, forgotPasswordService, getUserByIdService, getUsersService, loginUserService, registerUserService, updateUserService } from "../services/userService.js";

// Đăng ký
export const registerController = async (req, res) => {
    try {
        const user = await registerUserService(req.body);
        return res.status(201).json({ message: 'Đăng ký thành công', user });
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
};

// Đăng nhập
export const loginController = async (req, res) => {
    try {
        const data = await loginUserService(req.body);
        return res.json({ message: 'Đăng nhập thành công', ...data });
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
};

// Đăng xuất
export const logoutController = (req, res) => {
    // Nếu dùng cookie: res.clearCookie('token');
    return res.status(200).json({
        message: 'Logout success',
        status: 'OK'
    });
};

// Đổi mật khẩu
export const changePasswordController = async (req, res) => {
    try {
        const { username, name, oldPassword, newPassword, confirmPassword } = req.body;
        const result = await changePasswordService({ username, name, oldPassword, newPassword, confirmPassword });
        const httpCode = result?.statusCode || (result?.status === 'err' ? 400 : 200);
        return res.status(httpCode).json({
            status: result?.status || 'OK',
            message: result?.message
        });
    } catch (err) {
        return res.status(400).json({ status: 'err', message: err.message });
    }
};

// Quên mật khẩu
export const forgotPasswordController = async (req, res) => {
    try {
        const { email } = req.body;
        const result = await forgotPasswordService(email);
        const httpCode = result?.statusCode || (result?.status === 'err' ? 400 : 200);
        return res.status(httpCode).json({
            status: result?.status || 'OK',
            message: result?.message
        });
    } catch (err) {
        return res.status(400).json({ status: 'err', message: err.message });
    }
};

export const getUsersController = async (req, res) => {
    try {
        const response = await getUsersService(req.body)
        return res.json(response)
    } catch (error) {
        return res.status(500).json({
            message: error.message || 'Internal Server Error',
            status: 'err'
        });
    }
};

export const getUserByIdController = async (req, res) => {
    try {
        const { id } = req.params;
        const response = await getUserByIdService(id);
        return res.json(response);
    } catch (error) {
        return res.status(500).json({
            message: error.message || 'Internal Server Error',
            status: 'err'
        });
    }
};

export const createUserController = async (req, res) => {
    try {
        const { username, password } = req.body;
        if (username && password) {
            const response = await createUserService(req.body);
            return res.json(response);
        } else {
            return res.status(400).json({
                status: 'err',
                message: "Tham số là bắt buộc"
            })
        }
    } catch (error) {
        return res.status(500).json({
            message: error.message || 'Internal Server Error',
            status: 'err'
        });
    }
};

export const updateUserController = async (req, res) => {
    try {
        const { id } = req.params
        const data = req.body
        if (id) {
            const response = await updateUserService(id, data)
            if (response) {
                return res.json(response)
            } else {
                return res.status(500).json({
                    status: 'err',
                    message: 'Internal Server Error'
                })
            }
        }
    } catch (error) {
        return res.status(500).json({
            message: error.message || 'Internal Server Error',
            status: 'err'
        });
    }
};

export const deleteUserController = async (req, res) => {
    try {
        const { id } = req.params;
        if (id) {
            const response = await deleteUserService(id);
            if (response) {
                return res.json(response);
            } else {
                return res.status(500).json({
                    status: 'err',
                    message: 'Internal Server Error'
                });
            }
        } else {
            return res.status(500).json({
                status: 'err',
                message: 'User ID is required'
            });
        }
    } catch (error) {
        return res.status(500).json({
            message: error.message || 'Internal Server Error',
            status: 'err'
        });
    }
};
