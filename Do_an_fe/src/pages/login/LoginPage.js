
import { Button, Form, Input, Spin, Typography } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { login } from "../../api/auth";
import { useState } from "react";
import useNotificationModal from "../../hooks/useNotificationModal.js";

const { Title } = Typography;

export default function LoginPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { success, error, NotificationModalComponent } = useNotificationModal();
  const [loading, setLoading] = useState(false);

  /** Logic handle */
  const onFinish = async (values) => {
    const { username, password } = values;
    try {
      // setLoading(true);
      const res = await login({ username, password });

      if (!res?.token || !res?.user) {
        setLoading(false);
        error(res?.message || "Đăng nhập thất bại");
        return;
      }

      // Hiển thị thông báo thành công
      success("Đăng nhập thành công!");

      // Lưu thông tin đăng nhập vào localStorage
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("token", res.token);
      localStorage.setItem("role", res.user.role);
      localStorage.setItem("user", JSON.stringify(res.user));

      setTimeout(() => {
        // Ưu tiên chuyển hướng admin đến /admin
        if (res?.user?.role === "admin") {
          // Xóa redirectAfterLogin nếu có để tránh xung đột
          localStorage.removeItem("redirectAfterLogin");
          navigate("/admin");
        } else {
          // Kiểm tra xem có URL cần redirect sau khi đăng nhập không
          const redirectAfterLogin = localStorage.getItem("redirectAfterLogin");
          if (redirectAfterLogin) {
            localStorage.removeItem("redirectAfterLogin");
            navigate(redirectAfterLogin);
          } else {
            // Luôn chuyển về trang chủ sau khi đăng nhập
            navigate("/");
          }
        }
      }, 1500);
    } catch (error) {
      error(error?.message || "Đăng nhập thất bại");
      setLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 relative">
        {loading && (
          <div className="fixed inset-0 h-screen w-screen z-[9999] flex items-center justify-center bg-black bg-opacity-40">
            <Spin size="large" tip="Đang đăng nhập..." />
          </div>
        )}

        <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
          <Title level={3} className="text-center text-blue-600 font-bold">
            Đăng nhập
          </Title>

          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            initialValues={{ username: "", password: "" }}
          >
            <Form.Item
              label="Tài khoản"
              name="username"
              rules={[{ required: true, message: "Vui lòng nhập tài khoản!" }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Tên đăng nhập"
                style={{ height: 42, fontSize: 14 }}
              />
            </Form.Item>

            <Form.Item
              label="Mật khẩu"
              name="password"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Mật khẩu"
                style={{ height: 42, fontSize: 14 }}
              />
            </Form.Item>

            <div className="text-right mt-2 mb-3">
              <span
                onClick={() => navigate("/change-password")}
                className="text-blue-600 cursor-pointer hover:underline text-sm"
              >
                Đổi mật khẩu
              </span>
            </div>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                ghost
                style={{
                  padding: "20px 20px",
                  fontSize: 15,
                }}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Đăng nhập
              </Button>
            </Form.Item>
          </Form>

          <div className="text-center text-sm mt-4">
            <div className="mb-2">
              Bạn chưa có tài khoản?{" "}
              <span
                onClick={() => navigate("/register")}
                className="text-blue-600 cursor-pointer hover:underline"
              >
                Đăng ký
              </span>
            </div>
            <div>
              <span
                onClick={() => navigate("/forgot-password")}
                className="text-gray-500 cursor-pointer hover:text-blue-600 hover:underline"
              >
                Quên mật khẩu?
              </span>
            </div>
          </div>
        </div>
      </div>
      <NotificationModalComponent />
    </>
  );

}
