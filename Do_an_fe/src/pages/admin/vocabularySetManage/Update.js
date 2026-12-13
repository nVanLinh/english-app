import React, { useEffect } from "react";
import { Card, Form, Input, Button, Row, Col, Switch, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { getVocabularySetById, updateVocabularySet } from "../../../api/vocabularySet"; // ✅ API cho Vocabulary Set

export default function UpdateVocabularySetPage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      await updateVocabularySet(values);
      messageApi.success({
        content: "Cập nhật bộ từ vựng thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/vocabulary-set");
    } catch (error) {
      console.error("Lỗi khi cập nhật bộ từ vựng:", error);
      messageApi.error({
        content: "Cập nhật bộ từ vựng thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getVocabularySetById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
      });
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu bộ từ vựng!",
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
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT BỘ TỪ VỰNG</span>}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="id" hidden>
            <Input type="number" />
          </Form.Item>

          <Row gutter={24}>
            <Col span={24}>
              <Form.Item
                name="title"
                label="Tên bộ từ vựng"
                rules={[{ required: true, message: "Vui lòng nhập tên bộ từ vựng" }]}
              >
                <Input placeholder="Ví dụ: Từ vựng TOEIC, Từ vựng về Động vật..." />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/vocabulary-set")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
