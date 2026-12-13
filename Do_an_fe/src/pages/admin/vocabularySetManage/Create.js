import React from "react";
import { Card, Form, Input, Button, message } from "antd";
import { useNavigate } from "react-router-dom";
import { createVocabularySet } from "../../../api/vocabularySet";

export default function CreateVocabularySetPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      await createVocabularySet({
        ...values,
        total_words: 0,
      });
      messageApi.success({
        content: "Tạo bộ từ vựng thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/vocabulary-set");
    } catch (error) {
      console.error("Lỗi tạo bộ từ vựng:", error);
      messageApi.error({
        content: "Tạo bộ từ vựng thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>TẠO MỚI BỘ TỪ VỰNG</span>}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="title"
            label="Tên bộ từ vựng"
            rules={[{ required: true, message: "Vui lòng nhập tên bộ từ vựng" }]}
          >
            <Input placeholder="Nhập tên bộ từ vựng" />
          </Form.Item>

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
