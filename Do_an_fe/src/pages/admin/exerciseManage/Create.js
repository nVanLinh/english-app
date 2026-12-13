import React, { useEffect, useState } from "react";
import { Card, Form, Input, Button, Select, Row, Col, message } from "antd";
import { createExercise } from "../../../api/exercise";
import { getAllLesson } from "../../../api/lesson"; // ✅ API lấy danh sách bài học
import { useNavigate } from "react-router-dom";
import { trimCommonFields } from "../../../utils/formUtils";

export default function CreateExercisePage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // State
  const [messageApi, contextMessage] = message.useMessage();
  const [lessons, setLessons] = useState([]);

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before saving
      const trimmedValues = trimCommonFields(values);
      await createExercise(trimmedValues);
      messageApi.success({
        content: "Tạo bài tập thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/exercises");
    } catch (error) {
      messageApi.error({
        content: "Tạo bài tập thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchLessons = async () => {
    try {
      const res = await getAllLesson({ page: 1, limit: 100 });
      setLessons(res.data.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách bài học:", error);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>TẠO MỚI BÀI TẬP</span>}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={24}>
            {/* Tên bài tập */}
            <Col span={12}>
              <Form.Item
                name="title"
                label="Tên bài tập"
                rules={[{ required: true, message: "Vui lòng nhập tên bài tập" }]}
              >
                <Input placeholder="Nhập tên bài tập" />
              </Form.Item>
            </Col>

            {/* Loại bài tập */}
            <Col span={12}>
              <Form.Item
                name="type"
                label="Loại bài tập"
                rules={[{ required: true, message: "Vui lòng chọn loại bài tập" }]}
              >
                <Select placeholder="Chọn loại bài tập">
                  <Select.Option value="multiple_choice">Trắc nghiệm</Select.Option>
                  <Select.Option value="fill_blank">Điền vào chỗ trống</Select.Option>
                  <Select.Option value="writing">Viết đoạn văn (Writing)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            {/* Kỹ năng */}
            <Col span={12}>
              <Form.Item name="skill" label="Kỹ năng" initialValue="reading">
                <Select placeholder="Chọn kỹ năng">
                  <Select.Option value="listening">Nghe (Listening)</Select.Option>
                  <Select.Option value="reading">Đọc (Reading)</Select.Option>
                  <Select.Option value="writing">Viết (Writing)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            {/* Bài học */}
            <Col span={12}>
              <Form.Item
                name="lesson_id"
                label="Bài học"
                rules={[{ required: true, message: "Vui lòng chọn bài học" }]}
              >
                <Select 
                  placeholder="Chọn bài học"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                  notFoundContent="Không tìm thấy bài học"
                >
                  {lessons.map((lesson) => (
                    <Select.Option key={lesson.id} value={lesson.id}>
                      {lesson.title}
                    </Select.Option>
                  ))}
                </Select>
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
