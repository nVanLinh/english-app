import { Card, Form, Input, Button, message, Switch, Row, Col } from "antd";
import { useNavigate } from "react-router-dom";
import { createNews } from "../../../api/news";
import { trimCommonFields } from "../../../utils/formUtils";

export default function CreateNewsPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before saving
      const trimmedValues = trimCommonFields(values);
      await createNews(trimmedValues);
      messageApi.success({
        content: "Tạo tin tức thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/news");
    } catch (error) {
      console.error("Lỗi tạo tin tức:", error);
      messageApi.error({
        content: "Tạo tin tức thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>TẠO MỚI TIN TỨC</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ is_published: true }}
        >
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
                <Input placeholder="Nhập slug (tùy chọn, có thể tự sinh)" />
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
