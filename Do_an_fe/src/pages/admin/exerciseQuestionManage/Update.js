import React, { useEffect, useState } from "react";
import { Card, Form, Input, Button, Select, Row, Col, message, InputNumber } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { getAllExercise } from "../../../api/exercise";
import { getExerciseQuestionById, updateExerciseQuestion } from "../../../api/exerciseQuestion";
import { trimCommonFields } from "../../../utils/formUtils";

export default function UpdateExerciseQuestionPage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [exercises, setExercises] = useState([]);
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before processing
      const trimmedValues = trimCommonFields(values);
      
      // Xử lý options thành array (đồng bộ với placement test)
      if (trimmedValues.options && typeof trimmedValues.options === "string") {
        const optionsArray = trimmedValues.options.split('\n').filter(option => option.trim());
        trimmedValues.options = optionsArray;
      }
      if (trimmedValues.type === "writing" && !trimmedValues.correct_answer) {
        trimmedValues.correct_answer = null;
      }

      await updateExerciseQuestion(trimmedValues);
      messageApi.success("Cập nhật câu hỏi thành công!");
      navigate("/admin/exercises/questions");
    } catch (error) {
      messageApi.error("Cập nhật câu hỏi thất bại!");
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getExerciseQuestionById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
        options: res.data.options ? (Array.isArray(res.data.options) ? res.data.options.join('\n') : Object.values(res.data.options).join('\n')) : "",
      });
    } catch (error) {
      messageApi.error("Lỗi khi lấy dữ liệu câu hỏi!");
    }
  };

  const fetchExecise = async () => {
    try {
      const res = await getAllExercise({ page: 1, limit: 100 });
      setExercises(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách câu hỏi:", error);
    }
  };

  useEffect(() => {
    if (id) fetchDataById(id);
    fetchExecise();
  }, [id]);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT CÂU HỎI</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            type: "multiple_choice",
          }}
        >
          <Row gutter={24}>
            <Form.Item name="id" hidden>
              <Input type="number" />
            </Form.Item>

            <Col span={12}>
              <Form.Item
                name="question_text"
                label="Câu hỏi"
                rules={[{ required: true, message: "Vui lòng nhập câu hỏi" }]}
              >
                <Input.TextArea placeholder="Nhập câu hỏi" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="exercise_id"
                label="Bài tập"
                rules={[{ required: true, message: "Vui lòng chọn bài tập" }]}
              >
                <Select placeholder="Chọn bài tập">
                  {exercises.map((exercise) => (
                    <Select.Option key={exercise.id} value={exercise.id}>
                      {exercise.title} / {exercise.lesson_title}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="options"
                label="Tùy chọn"
                rules={[{ required: false }]}
              >
                <Input.TextArea 
                  rows={4}
                  placeholder="Nhập các tùy chọn, mỗi dòng một tùy chọn&#10;Ví dụ:&#10;Apples&#10;Bananas&#10;Oranges&#10;Mangoes" 
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="correct_answer"
                label="Đáp án đúng"
              >
                <Input placeholder="Nhập đáp án đúng (để trống nếu là bài Viết tự luận)" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="type"
                label="Loại bài tập"
                rules={[{ required: true, message: "Vui lòng chọn loại bài tập" }]}
              >
                <Select placeholder="Chọn loại bài tập">
                  <Select.Option value="multiple_choice">Trắc nghiệm</Select.Option>
                  <Select.Option value="fill_blank">Điền vào chỗ trống</Select.Option>
                  <Select.Option value="writing">Viết đoạn văn (≤ 200 chữ)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="max_words"
                label="Giới hạn số chữ (nếu là bài Viết)"
              >
                <InputNumber min={20} max={500} style={{ width: '100%' }} placeholder="200" />
              </Form.Item>
            </Col>

            {/* <Col span={12}>
              <Form.Item name="audio_url" label="File nghe (URL)">
                <Input placeholder="Nhập đường dẫn file audio" />
              </Form.Item>
            </Col> */}

            <Col span={12}>
              <Form.Item
                name="question_order"
                label="Thứ tự"
                rules={[
                  { required: true, message: "Vui lòng nhập thứ tự" },
                  { type: 'number', min: 1, message: "Thứ tự phải lớn hơn 0" }
                ]}
              >
                <InputNumber
                  placeholder="Nhập thứ tự hiển thị"
                  min={1}
                  max={999}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="explanation" label="Giải thích đáp án">
                <Input.TextArea 
                  rows={3}
                  placeholder="Nhập giải thích cho đáp án (sẽ hiển thị sau khi học sinh nộp bài)" 
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/exercises/questions")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
