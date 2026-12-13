import React, { useEffect } from "react";
import { Card, Form, Input, Button, Row, Col, Switch, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { getNewsById, updateNews } from "../../../api/news";
import { trimCommonFields } from "../../../utils/formUtils";

export default function UpdateNewsPage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before saving
      const trimmedValues = trimCommonFields(values);
      await updateNews(trimmedValues);
      messageApi.success("Cập nhật tin tức thành công!");
      navigate("/admin/news");
    } catch (error) {
      console.error("Lỗi khi cập nhật tin tức:", error);
      messageApi.error("Cập nhật tin tức thất bại!");
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getNewsById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
      });
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu tin tức!",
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
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT TIN TỨC</span>}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="id" hidden>
            <Input type="number" />
          </Form.Item>

          <Row gutter={24}>
            <Col span={24}>
              <Form.Item
                name="title"
                label="Tiêu đề"
                rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}
              >
                <Input placeholder="Nhập tiêu đề tin tức" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="slug" label="Slug">
                <Input placeholder="Nhập slug (tùy chọn)" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="summary" label="Tóm tắt">
                <Input.TextArea rows={3} placeholder="Nhập tóm tắt tin tức" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="content" label="Nội dung">
                <Input.TextArea rows={6} placeholder="Nhập nội dung chi tiết" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="thumbnail_url" label="Ảnh đại diện">
                <Input placeholder="Nhập URL ảnh đại diện" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                name="is_published"
                label="Trạng thái"
                valuePropName="checked"
              >
                <Switch checkedChildren="Xuất bản" unCheckedChildren="Nháp" />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/news")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
