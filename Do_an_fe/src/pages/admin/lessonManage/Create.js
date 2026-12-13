import {
  Card,
  Form,
  Input,
  InputNumber,
  Button,
  Select,
  Row,
  Col,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { createLesson } from "../../../api/lesson";
import { useEffect, useState } from "react";
import { getAllCourse } from "../../../api/course";
import { trimCommonFields } from "../../../utils/formUtils";

export default function CreateLessonPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // State
  const [messageApi, contextMessage] = message.useMessage();
  const [courses, setCourses] = useState([])

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before processing
      const trimmedValues = trimCommonFields(values);
      await createLesson(trimmedValues);
      messageApi.success({
        content: "Tạo bài học thành công!",
        style: {
          marginTop: '8vh',
        }
      });
      navigate("/admin/lessons");
    } catch (error) {
      console.error(error);
      messageApi.error({
        content: "Tạo bài học thất bại!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  };

  const fetchCourse = async () => {
    try {
      const response = await getAllCourse({ page: 1, limit: 100 })
      setCourses(response.data || [])
    } catch (error) {
      messageApi.error({
        content: "Lỗi khi tải danh sách chương!",
        style: {
          marginTop: '8vh',
        }
      });
    }
  }

  /** Effect */
  useEffect(() => {
    fetchCourse();
  }, []);

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>TẠO MỚI BÀI HỌC</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{}}
        >
          <Row gutter={24}>
            {/* Tiêu đề bài học */}
            <Col span={12}>
              <Form.Item
                name="title"
                label="Tiêu đề bài học"
                rules={[
                  { required: true, message: "Vui lòng nhập tiêu đề bài học" },
                ]}
              >
                <Input placeholder="Nhập tiêu đề bài học" />
              </Form.Item>
            </Col>

            {/* Chương */}
            <Col span={12}>
              <Form.Item
                name="course_id"
                label="Khóa học"
                rules={[{ required: true, message: "Vui lòng chọn khóa học" }]}
              >
                <Select
                  placeholder="Chọn khóa học"
                  allowClear
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                  notFoundContent="Không tìm thấy khóa học"
                >
                  {courses.map((course) => (
                    <Select.Option key={course.id} value={course.id}>
                      {course.title}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Video URL */}
            <Col span={12}>
              <Form.Item name="video_url" label="Video URL">
                <Input placeholder="Nhập link video (YouTube, Vimeo...)" />
              </Form.Item>
            </Col>

            {/* Nội dung */}
            <Col span={12}>
              <Form.Item name="content" label="Nội dung">
                <Input.TextArea rows={1} placeholder="Nhập nội dung bài học" />
              </Form.Item>
            </Col>


            {/* Thứ tự sắp xếp */}
            <Col span={12}>
              <Form.Item 
                name="sort_order" 
                label="Thứ tự sắp xếp"
                tooltip="Số thứ tự hiển thị bài học (để trống sẽ tự động đặt cuối)"
              >
                <InputNumber
                  min={1}
                  style={{ width: "100%" }}
                  placeholder="Nhập thứ tự (1, 2, 3...)"
                />
              </Form.Item>
            </Col>

            {/* Kỹ năng */}
            <Col span={12}>
              <Form.Item name="skill" label="Kỹ năng chính" initialValue="reading">
                <Select placeholder="Chọn kỹ năng">
                  <Select.Option value="listening">Nghe (Listening)</Select.Option>
                  <Select.Option value="reading">Đọc (Reading)</Select.Option>
                  <Select.Option value="writing">Viết (Writing)</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Nút tạo mới căn phải */}
          <Form.Item style={{ textAlign: "right" }}>
            <Button type="primary" htmlType="submit">
              Tạo mới
            </Button>
            <Button
              style={{ marginLeft: 8 }}
              danger
              onClick={() => navigate("/admin/lessons")}
            >
              Hủy
            </Button>
          </Form.Item>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
