// src/services/authService.js
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import User from '../models/user.js';
import { Op } from 'sequelize';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

// Đăng ký
export const registerUserService = async ({ fullname, username, email, password, role }) => {
    try {
        const existingUser = await User.findOne({
            where: {
                [Op.or]: [
                    { username },
                    { email }
                ]
            }
        });

        if (existingUser) {
            throw new Error('Email hoặc tên đăng nhập đã tồn tại');
        }

        // Mã hóa mật khẩu
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            fullname,
            username,
            email,
            password_hash: hashedPassword,
            role: role || "user"
        });

        return {
            id: newUser.id,
            fullname: newUser.fullname,
            username: newUser.username,
            email: newUser.email,
            role: newUser.role
        };
    } catch (error) {
        throw new Error(error.message || 'Lỗi đăng ký người dùng');
    }


};

// Đăng nhập
export const loginUserService = async ({ username, password }) => {
    // Tìm user theo username
    const user = await User.findOne({ where: { username } });

    if (!user) {
        return { message: 'Tên đăng nhập không tồn tại' };
    }

    // Kiểm tra mật khẩu
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
        return { message: 'Mật khẩu không đúng' };
    }

    // Cập nhật thời gian đăng nhập
    user.last_login = new Date();
    await user.save();

    // Tạo token
    const token = jwt.sign(
        { id: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: '30d' }
    );

    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            fullname: user.fullname,
            phone: user.phone,
            is_active: user.is_active,
            level: user.level,
        }
    };
};

// Đổi mật khẩu
export const changePasswordService = async ({ username, name, oldPassword, newPassword, confirmPassword }) => {
    const targetUsername = (username || name || '').toString().trim();
    if (!targetUsername || !oldPassword || !newPassword || !confirmPassword) {
        return { status: 'err', statusCode: 400, message: 'Vui lòng nhập đầy đủ thông tin đổi mật khẩu' };
    }

    // Kiểm tra mật khẩu mới và xác nhận
    if (newPassword !== confirmPassword) {
        return { status: 'err', statusCode: 400, message: 'Mật khẩu xác nhận không khớp' };
    }

    // Tìm user theo tên đăng nhập
    const user = await User.findOne({ where: { username: targetUsername } });
    if (!user) {
        return { status: 'err', statusCode: 404, message: 'Không tìm thấy người dùng' };
    }

    // Kiểm tra mật khẩu cũ
    const isMatch = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isMatch) {
        return { status: 'err', statusCode: 400, message: 'Mật khẩu hiện tại không đúng' };
    }

    // Mã hóa mật khẩu mới
    user.password_hash = await bcrypt.hash(newPassword, 10);
    await user.save();

    return { status: 'OK', statusCode: 200, message: 'Đổi mật khẩu thành công' };
}

// Quên mật khẩu
export const forgotPasswordService = async (email) => {
    const normalizedEmail = email ? email.toString().trim() : '';
    if (!normalizedEmail) {
        return { status: 'err', statusCode: 400, message: 'Vui lòng nhập địa chỉ email' };
    }

    // 1. Kiểm tra email
    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
        return { status: 'err', statusCode: 404, message: 'Email không tồn tại trong hệ thống' };
    }

    const emailUser = (process.env.EMAIL_USER || '').trim();
    const emailPass = (process.env.EMAIL_PASS || '').replace(/\s+/g, '');
    if (!emailUser || !emailPass) {
        return {
            status: 'err',
            statusCode: 500,
            message: 'Máy chủ chưa cấu hình EMAIL_USER / EMAIL_PASS để gửi email'
        };
    }

    // 2. Tạo mật khẩu mới và hash trước khi gửi (chưa ghi vào DB)
    const newPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 3. Cấu hình nodemailer & gửi email trước để tránh mất mật khẩu cũ nếu SMTP lỗi
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: emailUser,
            pass: emailPass
        }
    });

    try {
        await transporter.sendMail({
            from: `"Đội ngũ Hỗ trợ" <${emailUser}>`,
            to: normalizedEmail,
            subject: 'THÔNG BÁO: Cập nhật mật khẩu tài khoản của bạn',
            html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2 style="color: #2c7be5;">Xin chào,</h2>
                <p>Chúng tôi đã nhận được yêu cầu <strong>đặt lại mật khẩu</strong> cho tài khoản của bạn.</p>
                <div style="background-color: #f4f4f4; padding: 10px 15px; border-radius: 6px; display: inline-block; margin: 10px 0;">
                    <p style="margin: 0; font-size: 16px;">
                    <strong>Mật khẩu mới của bạn:</strong> 
                    <span style="color: #e63946; font-weight: bold;">${newPassword}</span>
                    </p>
                </div>
                <p>Vui lòng đăng nhập và <strong>thay đổi mật khẩu</strong> này ngay để đảm bảo an toàn cho tài khoản.</p>
                <p style="margin-top: 20px;">Trân trọng,<br>
                <strong>Đội ngũ Hỗ trợ</strong></p>
            </div>
        `,
        });
    } catch (mailError) {
        return {
            status: 'err',
            statusCode: 500,
            message: 'Không thể gửi email đặt lại mật khẩu. Vui lòng kiểm tra cấu hình SMTP hoặc thử lại sau!'
        };
    }

    // 4. Chỉ lưu mật khẩu mới vào DB sau khi gửi email thành công
    user.password_hash = hashedPassword;
    await user.save();

    return { status: 'OK', statusCode: 200, message: 'Mật khẩu mới đã được gửi qua email' };
};

export const getUsersService = (query) => {
    return new Promise(async (resolve, reject) => {
        try {
            const where = {};

            // ---- Điều kiện lọc ----
            if (query.keyword) {
                where[Op.or] = [
                    { fullname: { [Op.iLike]: `%${query.keyword.trim()}%` } },
                    { username: { [Op.iLike]: `%${query.keyword.trim()}%` } },
                ];
            }

            // ---- Phân trang ----
            const page = parseInt(query.page) || 1;
            const limit = parseInt(query.limit) || 10;
            const offset = (page - 1) * limit;

            // ---- Query ----
            const { rows, count } = await User.findAndCountAll({
                where,
                order: [["updated_at", "DESC"]],
                limit,
                offset,
            });

            resolve({
                status: "OK",
                data: {
                    data: rows,
                    pagination: {
                        total: count,
                        page,
                        limit,
                        totalPages: Math.ceil(count / limit),
                    },
                }
            });
        } catch (error) {
            return reject({
                message: error.message,
                status: 'err'
            })
        }
    });
};

export const getUserByIdService = async (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            const user = await User.findByPk(id);
            if (user) {
                resolve({
                    status: 'OK',
                    data: user
                });
            } else {
                return reject({
                    status: 'NOT_FOUND',
                    message: 'User không tồn tại'
                });
            }
        } catch (error) {
            return reject({
                message: error.message,
                status: 'err'
            });
        }
    });
};

export const createUserService = async (userData) => {
    return new Promise(async (resolve, reject) => {
        try {
            const isExist = await User.findOne({
                where: {
                    [Op.or]: [
                        { username: userData.username },
                        { email: userData.email }
                    ]
                }
            });

            if (isExist) {
                if (isExist.username === userData.username) {
                    return reject({
                        message: "Tên người dùng đã tồn tại",
                        status: "err",
                    });
                }
                if (isExist.email === userData.email) {
                    return reject({
                        message: "Email đã tồn tại",
                        status: "err",
                    });
                }
            }

            const hashedPassword = await bcrypt.hash(userData.password, 10);

            const newUser = await User.create({
                fullname: userData.fullname,
                username: userData.username,
                email: userData.email,
                password_hash: hashedPassword, // lưu hash
                role: userData.role || "user",
                level: userData.level,
                is_active: userData.is_active,
            });

            resolve({
                status: 'OK',
                message: 'Tạo người dùng thành công',
                data: newUser
            });
        } catch (error) {
            return reject({
                message: error.message,
                status: 'err'
            });
        }
    });
};

export const updateUserService = async (id, userData) => {
    return new Promise(async (resolve, reject) => {
        try {
            const user = await User.findByPk(id);

            if (!user) {
                return reject({
                    message: "Không tìm thấy user",
                    status: "err",
                });
            }

            if (Object.keys(userData).length === 0) {
                return reject({
                    message: "Không có dữ liệu để cập nhật",
                    status: "err",
                });
            }

            // Kiểm tra username đã tồn tại (ngoại trừ user hiện tại)
            if (userData.username) {
                const isCheckExist = await User.findOne({
                    where: {
                        id: { [Op.ne]: id }, // id khác user hiện tại
                        username: userData.username,
                    },
                });

                if (isCheckExist) {
                    return reject({
                        message: "Tên đăng nhập đã tồn tại",
                        status: "err",
                    });
                }
            }

            // Kiểm tra email đã tồn tại (ngoại trừ user hiện tại)
            if (userData.email) {
                const isEmailExist = await User.findOne({
                    where: {
                        id: { [Op.ne]: id },
                        email: userData.email,
                    },
                });

                if (isEmailExist) {
                    return reject({
                        message: "Email đã tồn tại",
                        status: "err",
                    });
                }
            }

            // Cập nhật user
            await User.update(userData, { where: { id } });

            // Lấy lại dữ liệu sau khi cập nhật
            const updatedUser = await User.findByPk(id);

            resolve({
                status: "OK",
                message: "Cập nhật user thành công",
                data: updatedUser,
            });
        } catch (error) {
            return reject({
                message: error.message,
                status: "err",
            });
        }
    });
};

export const deleteUserService = async (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            const findData = await User.findByPk(id);

            if (!findData) {
                return reject({
                    message: 'Không tìm thấy user',
                    status: 'err'
                });
            }

            await findData.destroy();

            resolve({
                status: 'OK',
                message: 'Xoá user thành công'
            });
        } catch (error) {
            return reject({
                message: error.message,
                status: 'err'
            });
        }
    });
};
