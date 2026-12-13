import React, { useEffect, useState } from "react";
import { Card, Form, Input, Button, Select, Row, Col, message } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { getExerciseById, updateExercise } from "../../../api/exercise";
import { getAllLesson } from "../../../api/lesson"; // ✅ import API lấy danh sách bài học
import { trimCommonFields } from "../../../utils/formUtils";

export default function UpdateExercisePage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [lessons, setLessons] = useState([]); // ✅ lưu danh sách bài học
  const [messageApi, contextMessage] = message.useMessage();

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before saving
      const trimmedValues = trimCommonFields(values);
      await updateExercise(trimmedValues);
      messageApi.success({
        content: "Cập nhật bài tập thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/exercises");
    } catch (error) {
      messageApi.error({
        content: "Cập nhật bài tập thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getExerciseById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
      });
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi lấy dữ liệu bài tập!",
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
      messageApi.error({
        content: "Lỗi khi lấy danh sách bài học!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  useEffect(() => {
    if (id) fetchDataById(id);
    fetchLessons(); // ✅ load danh sách bài học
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
                name="title"
                label="Tên bài tập"
                rules={[{ required: true, message: "Vui lòng nhập tên bài tập" }]}
              >
                <Input placeholder="Nhập tên bài tập" />
              </Form.Item>
            </Col>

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

            <Col span={12}>
              <Form.Item
                name="type"
                label="Dạng bài tập"
                rules={[{ required: true, message: "Vui lòng chọn dạng bài tập" }]}
              >
                <Select>
                  <Select.Option value="multiple_choice">Trắc nghiệm</Select.Option>
                  <Select.Option value="fill_blank">Điền vào chỗ trống</Select.Option>
                  <Select.Option value="writing">Viết đoạn văn (Writing)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="skill" label="Kỹ năng">
                <Select placeholder="Chọn kỹ năng" allowClear>
                  <Select.Option value="listening">Nghe (Listening)</Select.Option>
                  <Select.Option value="reading">Đọc (Reading)</Select.Option>
                  <Select.Option value="writing">Viết (Writing)</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/exercises")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
