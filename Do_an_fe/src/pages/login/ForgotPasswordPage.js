
import { useState } from "react";
import { Typography, Card, Input, Button, message } from "antd";
import { forgotPassword } from "../../api/auth";
import { useNavigate } from "react-router-dom";

const { Title, Paragraph } = Typography;

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [messageForgot, contextHolder] = message.useMessage();

  const handleSubmit = async () => {
    if (!email.trim()) {
      messageForgot.error("Vui lòng nhập địa chỉ email.");
      return;
    }
    setLoading(true);
    try {
      const res = await forgotPassword({ email: email.trim() });
      if (res?.status === "err") {
        messageForgot.error(res?.message || "Không thể đặt lại mật khẩu!");
      } else {
        messageForgot.success(res?.message || "Mật khẩu mới đã được gửi qua email.");
        setEmail("");
      }
    } catch (error) {
      messageForgot.error(error?.message || "Có lỗi xảy ra. Vui lòng thử lại!");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center bg-gray-100 px-4">
      <Card className="max-w-md w-full shadow-lg rounded-xl p-8">
        <Title level={2} className="mb-2 text-center text-blue-600 font-bold">
          Quên mật khẩu
        </Title>
        <Paragraph className="mb-6 text-center text-gray-600">
          Nhập địa chỉ email của bạn và chúng tôi sẽ gửi cho bạn mật khẩu mới.
        </Paragraph>
        <Input
          type="email"
          placeholder="Địa chỉ email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onPressEnter={handleSubmit}
          className="mb-4"
          size="large"
        />
        <div className="flex flex-col items-center gap-3">
          <Button
            type="primary"
            size="large"
            loading={loading}
            onClick={handleSubmit}
            className="rounded-full font-semibold w-48"
          >
            Gửi mật khẩu mới
          </Button>
          <Button type="link" onClick={() => navigate("/login")}>
            Quay lại đăng nhập
          </Button>
        </div>
      </Card>
      {contextHolder}
    </div>
  );
};

export default ForgotPasswordPage;
