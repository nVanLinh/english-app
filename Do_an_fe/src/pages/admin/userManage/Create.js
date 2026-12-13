import React from "react";
import { Card, Form, Input, Button, Select, Row, Col, message, Switch } from "antd";
import { useNavigate } from "react-router-dom";
import { createUser } from "../../../api/user";
import { trimCommonFields } from "../../../utils/formUtils";

export default function CreateUserPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before saving
      const trimmedValues = trimCommonFields(values);
      // Gửi dữ liệu tới API
      await createUser(trimmedValues);
      messageApi.success({
        content: "Tạo người dùng thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/users");
    } catch (error) {
      messageApi.error({
        content: "Tạo người dùng thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>TẠO MỚI NGƯỜI DÙNG</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            role: "user",
            is_active: true,
          }}
        >
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="fullname"
                label="Họ tên"
                rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
              >
                <Input placeholder="Nhập họ tên" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="username"
                label="Tên đăng nhập"
                rules={[{ required: true, message: "Vui lòng nhập tên đăng nhập" }]}
              >
                <Input placeholder="Nhập tên đăng nhập" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: "Vui lòng nhập email" },
                  { type: "email", message: "Email không hợp lệ" },
                ]}
              >
                <Input placeholder="Nhập email" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="password"
                label="Mật khẩu"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
              >
                <Input.Password placeholder="Nhập mật khẩu" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="role" label="Vai trò">
                <Select>
                  <Select.Option value="user">Học viên</Select.Option>
                  <Select.Option value="admin">Quản trị viên</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="level" label="Trình độ" >
                <Select placeholder="Chọn trình độ" allowClear>
                  <Select.Option value="a1">A1 (Sơ cấp)</Select.Option>
                  <Select.Option value="a2">A2 (Sơ trung cấp)</Select.Option>
                  <Select.Option value="b1">B1 (Trung cấp)</Select.Option>
                  <Select.Option value="b2">B2 (Trung cao cấp)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="is_active"
                label="Trạng thái"
                valuePropName="checked"
              >
                <Switch checkedChildren="Hoạt động" unCheckedChildren="Khóa" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              Tạo mới
            </Button>
            <Button style={{ marginLeft: 8 }} onClick={() => navigate(-1)}>
              Hủy
            </Button>
          </Form.Item>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
