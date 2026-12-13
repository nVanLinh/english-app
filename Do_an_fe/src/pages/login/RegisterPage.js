import {
  Button,
  Form,
  Input,
  Typography,
  message,
  Checkbox,
} from "antd";
import { LockOutlined, UserOutlined, MailOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { register } from "../../api/auth.js";
import useNotificationModal from "../../hooks/useNotificationModal.js";

const { Title } = Typography;

export default function RegisterPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { success, error, NotificationModalComponent } = useNotificationModal();

  /** Logic handle */
  const onFinish = async (values) => {
    const { fullname, username, email, password } = values;
    try {
      const res = await register({
        fullname: fullname,
        username: username,
        email,
        password
      });
      success(res?.message || "Đăng ký tài khoản thành công!");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      error(error?.message || "Đăng ký tài khoản thất bại. Vui lòng thử lại!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
        <Title level={3} className="text-center text-blue-600 font-bold">
          Đăng ký tài khoản
        </Title>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          <Form.Item
            label="Họ và tên"
            name="fullname"
            rules={[
              { required: true, message: "Vui lòng nhập họ và tên!" },
              { min: 2, message: "Họ và tên phải có ít nhất 2 ký tự!" },
              { max: 50, message: "Họ và tên không được quá 50 ký tự!" },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Họ và tên"
              style={{ height: 35, fontSize: 14 }}
            />
          </Form.Item>
          <Form.Item
            label="Tài khoản"
            name="username"
            className="mb-5"
            rules={[
              { required: true, message: "Vui lòng nhập tài khoản!" },
              { min: 3, message: "Tài khoản phải có ít nhất 3 ký tự!" },
              { max: 20, message: "Tài khoản không được quá 20 ký tự!" },
              {
                pattern: /^[a-zA-Z0-9_]+$/,
                message: "Tài khoản chỉ được chứa chữ cái, số và dấu gạch dưới!"
              }
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Tên đăng nhập"
              style={{ height: 35, fontSize: 14 }}
            />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            className="mb-5"
            rules={[
              { required: true, message: "Vui lòng nhập email!" },
              { type: "email", message: "Email không hợp lệ!" },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="example@email.com"
              style={{ height: 35, fontSize: 14 }}
            />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="password"
            hasFeedback
            rules={[
              { required: true, message: "Vui lòng nhập mật khẩu!" },
              { min: 6, message: "Mật khẩu phải có ít nhất 6 ký tự!" },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%^*?&#])\S+$/,
                message:
                  "Mật khẩu phải gồm chữ hoa, chữ thường, số, ký tự đặc biệt và không chứa khoảng trắng!",
              },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu" />
          </Form.Item>

          <Form.Item
            label="Xác nhận mật khẩu"
            name="confirm"
            dependencies={["password"]}
            hasFeedback
            rules={[
              { required: true, message: "Vui lòng xác nhận mật khẩu!" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value) {
                    return Promise.reject(new Error("Vui lòng xác nhận mật khẩu!"));
                  }
                  if (getFieldValue("password") !== value) {
                    return Promise.reject(new Error("Mật khẩu xác nhận không khớp!"));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Nhập lại mật khẩu" />
          </Form.Item>

          <Form.Item
            name="agreement"
            valuePropName="checked"
            className="mb-5"
            rules={[
              {
                validator: (_, value) =>
                  value
                    ? Promise.resolve()
                    : Promise.reject(
                      new Error("Vui lòng đồng ý với điều khoản sử dụng!")
                    ),
              },
            ]}
          >
            <Checkbox>
              Tôi đồng ý với{" "}
              <span className="text-blue-600 cursor-pointer hover:underline">
                điều khoản sử dụng
              </span>{" "}
              và{" "}
              <span className="text-blue-600 cursor-pointer hover:underline">
                chính sách bảo mật
              </span>
            </Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              className="bg-blue-600 hover:bg-blue-700"
              style={{
                padding: "20px 20px",
                fontSize: 15,
              }}
            >
              Đăng ký
            </Button>
          </Form.Item>
        </Form>

        <div className="text-center text-sm">
          Bạn đã có tài khoản?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-blue-600 cursor-pointer hover:underline"
          >
            Đăng nhập ngay
          </span>
        </div>
      </div>
      <NotificationModalComponent />
    </div>
  );
}
