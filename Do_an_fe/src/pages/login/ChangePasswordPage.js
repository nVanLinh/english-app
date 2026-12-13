import React, { useState } from "react";
import { Card, Input, Button, Typography, message, Form } from "antd";
import { changePassword } from "../../api/auth";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;

const ChangePasswordPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [messageChangePassword, contextHolder] = message.useMessage();

  /** Logic handle */
  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        username: values.username?.trim(),
      };
      const res = await changePassword(payload);
      if (res?.status === "err") {
        messageChangePassword.error(res?.message || "Đổi mật khẩu thất bại");
      } else {
        messageChangePassword.success(res?.message || "Đổi mật khẩu thành công");
        setTimeout(() => {
          navigate("/login");
        }, 600);
      }
    } catch (error) {
      messageChangePassword.error(error?.message || "Đổi mật khẩu thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 px-4">
      <Card className="max-w-md w-full shadow-lg rounded-xl p-8">
        <div className="mb-10">
          <Title level={2} className="text-center text-blue-600 font-bold">
            Đổi mật khẩu
          </Title>
        </div>
         <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            className="max-w-md mx-auto"
          >
            <Form.Item
              label="Tài khoản"
              name="username"
              rules={[{ required: true, message: "Vui lòng nhập tài khoản" }]}
            >
              <Input placeholder="Tài khoản" size="large" />
            </Form.Item>

            <Form.Item
              label="Mật khẩu hiện tại"
              name="oldPassword"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu hiện tại" }]}
            >
              <Input.Password placeholder="Mật khẩu hiện tại" size="large" />
            </Form.Item>

            <Form.Item
              label="Mật khẩu mới"
              name="newPassword"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu mới" }]}
            >
              <Input.Password placeholder="Mật khẩu mới" size="large" />
            </Form.Item>

            <Form.Item
              label="Nhập lại mật khẩu mới"
              name="confirmPassword"
              dependencies={["newPassword"]}
              rules={[
                { required: true, message: "Vui lòng nhập lại mật khẩu mới" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("newPassword") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error("Mật khẩu xác nhận không khớp")
                    );
                  },
                }),
              ]}
            >
              <Input.Password placeholder="Nhập lại mật khẩu mới" size="large" />
            </Form.Item>

            <Form.Item className="mb-0">
              <div className="flex flex-col items-center gap-2">
                <Button
                  type="primary"
                  size="large"
                  loading={loading}
                  htmlType="submit"
                  className="rounded-full font-semibold w-44"
                >
                  Đổi mật khẩu
                </Button>
                <Button type="link" onClick={() => navigate("/login")}>
                  Quay lại đăng nhập
                </Button>
              </div>
            </Form.Item>
          </Form>
      </Card>
      {contextHolder}
    </div>
  );
};

export default ChangePasswordPage;
