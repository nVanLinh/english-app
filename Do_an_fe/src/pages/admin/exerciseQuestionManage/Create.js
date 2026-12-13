import { useEffect, useState } from "react";
import { Card, Form, Input, Button, Select, Row, Col, message, InputNumber } from "antd";
import { useNavigate } from "react-router-dom";
import { createExerciseQuestion } from "../../../api/exerciseQuestion";
import { getAllExercise } from "../../../api/exercise";
import { trimCommonFields } from "../../../utils/formUtils";

export default function CreateExerciseQuestionPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // State
  const [messageApi, contextMessage] = message.useMessage();
  const [exercises, setExercises] = useState([]);
  const selectedType = Form.useWatch("type", form) || "multiple_choice";

  const handleSubmit = async (values) => {
    console.log(values);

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

      await createExerciseQuestion(trimmedValues);
      messageApi.success("Tạo câu hỏi thành công!");
      navigate("/admin/exercises/questions");
    } catch (error) {
      messageApi.error("Tạo câu hỏi thất bại!");
    }
  };

  const fetchExecise = async () => {
    try {
      const res = await getAllExercise({ page: 1, limit: 100 });
      setExercises(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài tập:", error);
    }
  };

  useEffect(() => {
    fetchExecise();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>TẠO MỚI CÂU HỎI</span>}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="question_text"
                label="Câu hỏi"
                rules={[{ required: true, message: "Vui lòng nhập câu hỏi" }]}
              >
                <Input placeholder="Nhập câu hỏi" />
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
                label={selectedType === "writing" ? "Đáp án mẫu (tùy chọn)" : "Đáp án đúng"}
                rules={selectedType === "writing" ? [] : [{ required: true , message: "Vui lòng nhập đáp án đúng" }]}
              >
                <Input placeholder={selectedType === "writing" ? "Không bắt buộc với bài Viết" : "Nhập đáp án đúng (nhiều đáp án phân cách bằng |)"} />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="type"
                label="Loại bài tập"
                rules={[{ required: true, message: "Vui lòng chọn loại bài tập" }]}
                initialValue="multiple_choice"
              >
                <Select placeholder="Chọn loại bài tập">
                  <Select.Option value="multiple_choice">Trắc nghiệm</Select.Option>
                  <Select.Option value="fill_blank">Điền vào chỗ trống</Select.Option>
                  <Select.Option value="writing">Viết đoạn văn (≤ 200 chữ)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            {selectedType === "writing" && (
              <Col span={12}>
                <Form.Item
                  name="max_words"
                  label="Giới hạn số chữ tối đa"
                  initialValue={200}
                >
                  <InputNumber min={20} max={500} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            )}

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
                initialValue={1}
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

          {/* Nút hành động */}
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
