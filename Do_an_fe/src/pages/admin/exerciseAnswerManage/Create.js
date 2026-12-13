import { useEffect, useState } from "react";
import { Card, Form, Input, Button, Select, Row, Col, Checkbox, message } from "antd";
import { useNavigate } from "react-router-dom";
import { createExerciseAnswer } from "../../../api/exerciseAnswer";
import { getAllUser } from "../../../api/user";
import { getAllExerciseQuestion } from "../../../api/exerciseQuestion";

export default function CreateExerciseAnswerPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // State
  const [messageApi, contextMessage] = message.useMessage();
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);

  const handleSubmit = async (values) => {
    try {
      await createExerciseAnswer(values);
      messageApi.success({
        content: "Tạo câu trả lời thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/exercise-answers");
    } catch (error) {
      messageApi.error({
        content: "Tạo câu trả lời thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchData = async () => {
    try {
      const resUsers = await getAllUser({ page: 1, limit: 100 });
      setUsers(resUsers.data.data || []);

      const resQuestions = await getAllExerciseQuestion({ page: 1, limit: 100 });
      setQuestions(resQuestions.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>TẠO MỚI CÂU TRẢ LỜI</span>}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="user_id"
                label="Học viên"
                rules={[{ required: true, message: "Vui lòng chọn học viên" }]}
              >
                <Select placeholder="Chọn học viên">
                  {users.map((user) => (
                    <Select.Option key={user.id} value={user.id}>
                      {user.full_name || user.username}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="question_id"
                label="Câu hỏi"
                rules={[{ required: true, message: "Vui lòng chọn câu hỏi" }]}
              >
                <Select placeholder="Chọn câu hỏi">
                  {questions.map((q) => (
                    <Select.Option key={q.id} value={q.id}>
                      {q.title || `Câu hỏi #${q.id}`}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                name="answer_text"
                label="Đáp án"
                rules={[{ required: true, message: "Vui lòng nhập đáp án" }]}
              >
                <Input.TextArea placeholder="Nhập câu trả lời của học viên" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="is_correct" valuePropName="checked">
                <Checkbox>Đúng</Checkbox>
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
