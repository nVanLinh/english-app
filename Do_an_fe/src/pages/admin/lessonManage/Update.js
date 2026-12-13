import { useEffect, useState } from "react";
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
import { useNavigate, useParams } from "react-router-dom";
import { getLessonById, updateLesson } from "../../../api/lesson";
import { getAllCourse } from "../../../api/course";
import { trimCommonFields } from "../../../utils/formUtils";

export default function UpdateLessonPage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // State
  const [messageApi, contextMessage] = message.useMessage();
  const [courses, setCourses] = useState([])

  const handleSubmit = async (values) => {
    try {
      // Trim whitespace from input fields before processing
      const trimmedValues = trimCommonFields(values);
      await updateLesson(trimmedValues);
      messageApi.success("Cập nhật bài học thành công!");
      navigate("/admin/lessons");
    } catch (error) {
      console.error(error);
      messageApi.error("Cập nhật bài học thất bại!");
    }
  };

  const fetchDataById = async (id) => {
    try {
      const res = await getLessonById(id);
      form.setFieldsValue({
        ...res.data,
        id: Number(res.data.id),
      });
    } catch (error) {
      messageApi.error("Lỗi khi lấy dữ liệu bài học!");
    }
  };

  const fetchCourse = async () => {
    try {
      const response = await getAllCourse({ page: 1, limit: 100 })
      setCourses(response.data || [])
    } catch (error) {
      messageApi.error("Lỗi khi tải danh sách khóa học!");
    }
  }

  // Fetch khi load trang
  useEffect(() => {
    if (id) fetchDataById(id);
  }, []);

  useEffect(() => {
    fetchCourse()
  }, [])

  return (
    <div className="container py-8">
      <Card title={<span style={{ fontSize: 20 }}>CẬP NHẬT BÀI HỌC</span>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{}}
        >
          <Row gutter={24}>
            {/* hidden id */}
            <Form.Item name="id" hidden>
              <Input type="number" />
            </Form.Item>

            {/* Tiêu đề */}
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
              <Form.Item name="skill" label="Kỹ năng chính">
                <Select placeholder="Chọn kỹ năng" allowClear>
                  <Select.Option value="listening">Nghe (Listening)</Select.Option>
                  <Select.Option value="reading">Đọc (Reading)</Select.Option>
                  <Select.Option value="writing">Viết (Writing)</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Nút hành động */}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="primary" ghost htmlType="submit">
              Cập nhật
            </Button>
            <Button danger onClick={() => navigate("/admin/lessons")}>
              Hủy
            </Button>
          </div>
        </Form>
        {contextMessage}
      </Card>
    </div>
  );
}
