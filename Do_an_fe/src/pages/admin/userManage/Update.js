import React, { useEffect } from "react";
import { Card, Form, Input, Button, Select, Row, Col, Switch, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { getUserById, updateUser } from "../../../api/user";
import { trimCommonFields } from "../../../utils/formUtils";

export default function UpdateUserPage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // State
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before saving
      const trimmedValues = trimCommonFields(values);
      await updateUser(trimmedValues);
      messageApi.success({
        content: "Cập nhật người dùng thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/users");
    } catch (error) {
      messageApi.error({
        content: "Cập nhật người dùng thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getUserById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
      });
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu người dùng!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  useEffect(() => {
    if (id) fetchDataById(id);
  }, [id]);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT NGƯỜI DÙNG</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={24}>
            <Form.Item name="id" hidden>
              <Input type="number" />
            </Form.Item>

            <Col span={12}>
              <Form.Item
                name="fullname"
                label="Họ tên"
                rules={[{ required: true, message: "Vui lòng nhập họ và tên" }]}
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
                  { type: "email", message: "Email không hợp lệ" }
                ]}
              >
                <Input placeholder="Nhập email" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="role"
                label="Vai trò"
                rules={[{ required: true, message: "Vui lòng chọn vai trò" }]}
              >
                <Select>
                  <Select.Option value="user">Người dùng</Select.Option>
                  <Select.Option value="admin">Quản trị viên</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="level" label="Trình độ">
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
                <Switch checkedChildren="Kích hoạt" unCheckedChildren="Khóa" />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/users")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
