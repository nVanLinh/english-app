import React, { useEffect, useState } from "react";
import { Card, Form, Input, Button, Select, Row, Col, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { getAllExercise, getExerciseById, updateExercise } from "../../../api/exercise";
import { getAllLesson } from "../../../api/lesson"; // ✅ import API lấy danh sách bài học
import { getExerciseQuestionById, updateExerciseQuestion } from "../../../api/exerciseQuestion";
import { updateExerciseAnswer } from "../../../api/exerciseAnswer";
import { trimCommonFields } from "../../../utils/formUtils";

export default function UpdateExerciseQuestionPage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [exercises, setExercises] = useState([]);
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before saving
      const trimmedValues = trimCommonFields(values);

      await updateExerciseAnswer(trimmedValues);
      messageApi.success({
        content: "Cập nhật câu trả lời thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/exercises/answers");
    } catch (error) {
      messageApi.error({
        content: "Cập nhật câu trả lời thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getExerciseQuestionById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
        options: res.data.options ? Object.values(res.data.options).join(", ") : "",
      });
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu câu hỏi!",
        style: {
          marginTop: '8vh',
        }
      });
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
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT BÀI TẬP</span>}>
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
                      {exercise.title}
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
                <Input.TextArea placeholder='Ví dụ: Apples,Bananas,Oranges,Mangoes' />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="correct_answer"
                label="Đáp án đúng"
                rules={[{ required: true }]}
              >
                <Input placeholder="Nhập đáp án đúng" />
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
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="audio_url" label="File nghe (URL)">
                <Input placeholder="Nhập đường dẫn file audio" />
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
