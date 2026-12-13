import React, { useEffect, useState } from "react";
import { Card, Form, Input, Button, Row, Col, message, Select } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { getFlashcardById, updateFlashcard } from "../../../api/flashcard"; // ✅ Đúng API
import { getAllVocabularySet } from "../../../api/vocabularySet";

export default function UpdateFlashcardPage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [messageApi, contextMessage] = message.useMessage();
  const [vocabularySets, setVocabularySets] = useState([]);

  const handleSubmit = async (values) => {
    try {
      await updateFlashcard(values); // ✅ gửi id + values
      messageApi.success({
        content: "Cập nhật flashcard thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/flashcards");
    } catch (error) {
      console.error("Lỗi khi cập nhật flashcard:", error);
      messageApi.error({
        content: "Cập nhật flashcard thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getFlashcardById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
      });
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu flashcard!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchVocabularySets = async () => {
    try {
      const res = await getAllVocabularySet({ page: 1, limit: 100 });
      setVocabularySets(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách bộ từ vựng:", error);
    }
  };

  useEffect(() => {
    if (id) fetchDataById(id);
    fetchVocabularySets();
  }, [id]);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT FLASHCARD</span>}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="id" hidden>
            <Input type="number" />
          </Form.Item>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="word"
                label="Từ vựng"
                rules={[{ required: true, message: "Vui lòng nhập từ vựng" }]}
              >
                <Input placeholder="Nhập từ vựng" />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="phonetic"
                label="Phiên âm"
                rules={[{ required: true, message: "Vui lòng nhập phiên âm" }]}
              >
                <Input placeholder="Nhập phiên âm" />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="word_type"
                label="Loại từ"
                rules={[{ required: true, message: "Vui lòng chọn loại từ" }]}
              >
                <Select placeholder="Chọn loại từ">
                  <Select.Option value="noun">Danh từ (Noun)</Select.Option>
                  <Select.Option value="verb">Động từ (Verb)</Select.Option>
                  <Select.Option value="adjective">Tính từ (Adjective)</Select.Option>
                  <Select.Option value="adverb">Trạng từ (Adverb)</Select.Option>
                  <Select.Option value="pronoun">Đại từ (Pronoun)</Select.Option>
                  <Select.Option value="preposition">Giới từ (Preposition)</Select.Option>
                  <Select.Option value="conjunction">Liên từ (Conjunction)</Select.Option>
                  <Select.Option value="interjection">Thán từ (Interjection)</Select.Option>
                  <Select.Option value="compound_noun">Cụm danh từ</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="definition"
                label="Định nghĩa"
                rules={[{ required: true, message: "Vui lòng nhập định nghĩa" }]}
              >
                <Input.TextArea placeholder="Nhập định nghĩa" rows={1} />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="vocabulary_set_id"
                label="Bộ từ vựng"
                rules={[{ required: true, message: "Vui lòng chọn bộ từ vựng" }]}
              >
                <Select placeholder="Chọn bộ từ vựng">
                  {vocabularySets.map((set) => (
                    <Select.Option key={set.id} value={set.id}>
                      {set.title}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="example_sentence"
                label="Câu ví dụ"
              >
                <Input.TextArea placeholder="Nhập câu ví dụ" rows={1} />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="example_translation"
                label="Dịch câu ví dụ"
              >
                <Input.TextArea placeholder="Nhập bản dịch câu ví dụ" rows={1} />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="image_url"
                label="Link hình ảnh"
              >
                <Input placeholder="Nhập URL hình ảnh" />
              </Form.Item>
            </Col>

            {/* <Col span={8}>
              <Form.Item
                name="audio_url"
                label="Link âm thanh"
              >
                <Input placeholder="Nhập URL file audio" />
              </Form.Item>
            </Col> */}
          </Row>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/flashcards")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
